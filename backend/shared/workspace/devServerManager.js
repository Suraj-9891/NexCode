import { spawn, exec } from "child_process"
import { promisify } from "util"
import path from "path"
import fsSync from "fs"
import fs from "fs/promises"
import {
  ensureWorkspaceExists,
  healWorkspaceLayout,
  resolveWorkingDir,
  getProjectWorkspace
} from "./workspaceManager.js"
import {
  allocateProjectPort,
  isServerReady,
  releaseProjectPort,
  getProjectPort
} from "./portManager.js"

const execAsync = promisify(exec)

// Map: projectId -> { process, port, status, logs: string[], startedAt, error }
// Status values: "idle" | "installing" | "starting" | "running" | "stopped" | "error"
const activeDevServers = new Map()
const installingProjects = new Set() // Workspace install mutex

const MAX_LOG_LINES = 150

const appendLog = (serverInfo, text) => {
  if (!text) return
  const lines = String(text).split(/\r?\n/).filter(line => line.length > 0)
  for (const line of lines) {
    serverInfo.logs.push(line)
    if (serverInfo.logs.length > MAX_LOG_LINES) {
      serverInfo.logs.shift()
    }
  }
}

/**
 * Gets the current dev server status, logs, and port for a project.
 */
export const getDevServerState = async (projectId) => {
  const cleanId = String(projectId).trim()
  const info = activeDevServers.get(cleanId)

  if (!info) {
    const allocated = getProjectPort(cleanId)
    // Check if an external server (e.g. started via manual terminal) is listening
    if (allocated && (await isServerReady(allocated))) {
      return {
        running: true,
        status: "running",
        port: allocated,
        url: `/preview/${cleanId}/`,
        logs: ["[Info] Server running via terminal shell"],
        error: null
      }
    }
    return {
      running: false,
      status: "idle",
      port: allocated || 5173,
      url: null,
      logs: [],
      error: null
    }
  }

  // If marked running, double check TCP socket is alive
  if (info.status === "running") {
    const ready = await isServerReady(info.port)
    if (!ready) {
      info.status = "stopped"
    }
  }

  return {
    running: info.status === "running",
    status: info.status,
    port: info.port,
    url: info.status === "running" ? `/preview/${cleanId}/` : null,
    logs: [...info.logs],
    error: info.error || null,
    startedAt: info.startedAt
  }
}

/**
 * Returns recent console logs for the project dev server.
 */
export const getDevServerLogs = (projectId) => {
  const cleanId = String(projectId).trim()
  const info = activeDevServers.get(cleanId)
  return info ? [...info.logs] : []
}

/**
 * Stops an active project dev server.
 */
export const stopProjectDevServer = async (projectId) => {
  const cleanId = String(projectId).trim()
  const info = activeDevServers.get(cleanId)
  if (!info) return { success: true, message: "No active server to stop" }

  console.log(`[DevServerManager] Stopping dev server for project ${cleanId}...`)

  if (info.process) {
    try {
      if (process.platform === "win32") {
        await new Promise((resolve) => {
          const killer = spawn("taskkill", ["/pid", String(info.process.pid), "/f", "/t"])
          killer.on("close", () => setTimeout(resolve, 300))
          killer.on("error", resolve)
          setTimeout(resolve, 800)
        })
      } else {
        info.process.kill("SIGTERM")
      }
    } catch (e) {
      console.warn(`[DevServerManager] Warning stopping process:`, e.message)
    }
  }

  info.status = "stopped"
  info.process = null
  appendLog(info, "[Info] Development server stopped.")
  releaseProjectPort(cleanId)

  return { success: true, message: "Dev server stopped successfully" }
}

/**
 * Starts or restarts the dev server for a project in the background.
 * Automatically runs 'npm install' if dependencies are not yet installed.
 */
export const startProjectDevServer = async (projectId) => {
  const cleanId = String(projectId).trim()

  // If already running and active, return current state
  const existing = activeDevServers.get(cleanId)
  if (existing && existing.status === "running") {
    const alive = await isServerReady(existing.port)
    if (alive) {
      return {
        success: true,
        running: true,
        port: existing.port,
        url: `/preview/${cleanId}/`,
        message: "Server is already running"
      }
    }
  }

  // If previously started process is lingering, kill it
  if (existing?.process) {
    await stopProjectDevServer(cleanId)
  }

  const serverInfo = {
    process: null,
    port: null,
    status: "starting",
    logs: [],
    startedAt: new Date().toISOString(),
    error: null
  }
  activeDevServers.set(cleanId, serverInfo)

  appendLog(serverInfo, `[DevServer] Initializing project workspace for ${cleanId}...`)

  try {
    // 1. Ensure physical workspace exists and directory layout is normalized
    await ensureWorkspaceExists(cleanId)
    await healWorkspaceLayout(cleanId)
    const cwd = await resolveWorkingDir(cleanId)

    const packageJsonPath = path.join(cwd, "package.json")
    if (!fsSync.existsSync(packageJsonPath)) {
      serverInfo.status = "error"
      serverInfo.error = "package.json not found in project workspace."
      appendLog(serverInfo, `[Error] ${serverInfo.error}`)
      return { success: false, message: serverInfo.error }
    }

    // 2. Read package.json to inspect scripts and dependencies
    const pkgRaw = await fs.readFile(packageJsonPath, "utf-8")
    let pkg = {}
    try {
      pkg = JSON.parse(pkgRaw)
    } catch (e) {
      serverInfo.status = "error"
      serverInfo.error = "Invalid package.json format."
      appendLog(serverInfo, `[Error] Failed to parse package.json: ${e.message}`)
      return { success: false, message: serverInfo.error }
    }

    // Check if scripts.dev exists, fallback to 'start' or 'vite'
    const hasDevScript = Boolean(pkg.scripts?.dev)
    const hasStartScript = Boolean(pkg.scripts?.start)
    const runScript = hasDevScript ? "dev" : (hasStartScript ? "start" : null)

    // 3. Check node_modules - if missing, run 'npm install' automatically with install mutex
    const nodeModulesPath = path.join(cwd, "node_modules")
    const needsInstall = !fsSync.existsSync(nodeModulesPath)

    if (installingProjects.has(cleanId)) {
      serverInfo.status = "installing"
      appendLog(serverInfo, "[DevServer] An installation is already in progress for this workspace, waiting...")
      for (let i = 0; i < 40; i++) {
        await new Promise(r => setTimeout(r, 1000))
        if (!installingProjects.has(cleanId)) break
      }
    } else if (needsInstall) {
      installingProjects.add(cleanId)
      serverInfo.status = "installing"
      appendLog(serverInfo, "[DevServer] Installing dependencies with 'npm install' (lean memory mode)...")

      const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm"
      try {
        const { stdout, stderr } = await execAsync(
          `${npmCmd} install --no-audit --no-fund --no-progress --prefer-offline --maxsockets=3`,
          { 
            cwd, 
            timeout: 120000,
            env: {
              ...process.env,
              NODE_OPTIONS: "--max-old-space-size=128",
              NPM_CONFIG_PROGRESS: "false",
              NPM_CONFIG_AUDIT: "false",
              NPM_CONFIG_FUND: "false",
              NPM_CONFIG_MAXSOCKETS: "3",
              NPM_CONFIG_PREFER_OFFLINE: "true"
            }
          }
        )
        if (stdout) appendLog(serverInfo, stdout)
        if (stderr) appendLog(serverInfo, stderr)
        appendLog(serverInfo, "✔ Dependencies installed successfully.")
      } catch (installErr) {
        serverInfo.status = "error"
        serverInfo.error = `npm install failed: ${installErr.message}`
        appendLog(serverInfo, `[Error] ${serverInfo.error}`)
        return { success: false, message: serverInfo.error }
      } finally {
        installingProjects.delete(cleanId)
      }
    }

    // 4. Allocate dynamic TCP port for this project dev server
    const port = await allocateProjectPort(cleanId)
    serverInfo.port = port
    serverInfo.status = "starting"

    appendLog(serverInfo, `[DevServer] Starting dev server on allocated port ${port}...`)

    const npmExecutable = process.platform === "win32" ? "npm.cmd" : "npm"
    const scriptCmd = String(pkg.scripts?.[runScript] || "")
    const isVite = scriptCmd.includes("vite")
    const spawnArgs = isVite
      ? ["run", runScript, "--", "--port", String(port), "--host", "0.0.0.0", "--cors"]
      : ["run", runScript || "dev"]

    const child = spawn(npmExecutable, spawnArgs, {
      cwd,
      env: {
        ...process.env,
        PORT: String(port),
        VITE_PORT: String(port),
        HOST: "0.0.0.0",
        BROWSER: "none",
        FORCE_COLOR: "1"
      },
      shell: true
    })

    serverInfo.process = child

    child.stdout?.on("data", (chunk) => {
      appendLog(serverInfo, chunk.toString())
    })

    child.stderr?.on("data", (chunk) => {
      appendLog(serverInfo, chunk.toString())
    })

    child.on("exit", (code, signal) => {
      console.log(`[DevServer] Project ${cleanId} dev server exited with code ${code}, signal ${signal}`)
      appendLog(serverInfo, `[DevServer] Server exited (code: ${code}, signal: ${signal})`)
      if (serverInfo.status === "running" || serverInfo.status === "starting") {
        serverInfo.status = "stopped"
      }
    })

    child.on("error", (err) => {
      console.error(`[DevServer Error] Project ${cleanId}:`, err.message)
      appendLog(serverInfo, `[Error] Process error: ${err.message}`)
      serverInfo.status = "error"
      serverInfo.error = err.message
    })

    // 5. Poll for server readiness (up to 20 seconds)
    let isReady = false
    for (let i = 0; i < 40; i++) {
      await new Promise(r => setTimeout(r, 500))
      if (await isServerReady(port)) {
        isReady = true
        break
      }
      if (serverInfo.status === "error" || serverInfo.status === "stopped") {
        break
      }
    }

    if (isReady) {
      serverInfo.status = "running"
      appendLog(serverInfo, `✔ Live development server is listening on http://127.0.0.1:${port}`)
      return {
        success: true,
        running: true,
        port,
        url: `/preview/${cleanId}/`,
        message: "Development server started successfully"
      }
    } else {
      appendLog(serverInfo, `[DevServer] Server process spawned, listening probe in progress...`)
      return {
        success: true,
        running: false,
        port,
        url: `/preview/${cleanId}/`,
        message: "Server process launched, waiting for initial bind"
      }
    }

  } catch (err) {
    serverInfo.status = "error"
    serverInfo.error = err.message
    appendLog(serverInfo, `[Fatal Error]: ${err.message}`)
    return { success: false, message: err.message }
  }
}
