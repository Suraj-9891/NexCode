import express from "express"
import dotenv from "dotenv"
dotenv.config()
import { connectDb } from "./config/db.js"
import http from "http"
import { Server } from "socket.io"
import os from "os"
import path from "path"
import fsSync from "fs"
import { spawn as cpSpawn } from "child_process"
import mongoose from "mongoose"
import { 
  getProjectWorkspace, 
  syncTreeToDisk, 
  resolveWorkingDir, 
  healWorkspaceLayout,
  ensureWorkspaceExists
} from "../../shared/workspace/workspaceManager.js"
import { 
  allocateProjectPort, 
  getProjectPort, 
  getProjectDevServerStatus, 
  releaseProjectPort 
} from "../../shared/workspace/portManager.js"

let pty = null
try {
  const ptyImport = await import("node-pty")
  pty = ptyImport.default || ptyImport
} catch (e) {
  console.log("[Terminal] node-pty native module unavailable, using child_process fallback")
}

function spawnPty(shell, args, options) {
  if (pty && typeof pty.spawn === "function") {
    try {
      return pty.spawn(shell, args, options)
    } catch (err) {
      console.warn("[Terminal] pty.spawn failed, falling back to child_process:", err.message)
    }
  }

  const child = cpSpawn(shell, args, {
    cwd: options.cwd,
    env: options.env,
    shell: true
  })

  let onDataCb = null
  let onExitCb = null

  child.stdout?.on("data", (chunk) => {
    if (onDataCb) onDataCb(chunk.toString())
  })
  child.stderr?.on("data", (chunk) => {
    if (onDataCb) onDataCb(chunk.toString())
  })
  child.on("exit", (code) => {
    if (onExitCb) onExitCb({ exitCode: code })
  })

  return {
    onData: (cb) => { onDataCb = cb },
    onExit: (cb) => { onExitCb = cb },
    write: (data) => {
      if (child.stdin && child.stdin.writable) {
        child.stdin.write(data)
      }
    },
    resize: () => {},
    kill: () => {
      try { child.kill() } catch {}
    }
  }
}

const defaultTerminalPort = 8009
const initialPort = process.env.PORT || process.env.TERMINAL_PORT
dotenv.config()
const port = Number(initialPort || process.env.PORT || process.env.TERMINAL_PORT || defaultTerminalPort)
const app = express()
app.use(express.json())

// Dedicated health endpoint for Gateway and supervisor monitoring
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "terminal",
    port,
    uptime: process.uptime(),
    activeSessions: sessions.size
  })
})

const fileServiceUrl = process.env.FILE_SERVICE_URL || "http://127.0.0.1:8008"
const SHELL = process.platform === "win32" ? "powershell.exe" : "bash"

const server = http.createServer(app)
const io = new Server(server, {
  cors: {
    origin: true,
    credentials: true
  }
})

// Store active terminal sessions by socket.id
const sessions = new Map()

const send = (socket, data) => {
  if (!socket || !socket.connected) return
  socket.emit("terminal:data", String(data || ""))
}

const normaliseCols = (cols) => {
  const value = Number(cols)
  if (!Number.isFinite(value)) return 80
  return Math.max(20, Math.min(Math.floor(value), 500))
}

const normaliseRows = (rows) => {
  const value = Number(rows)
  if (!Number.isFinite(value)) return 30
  return Math.max(5, Math.min(Math.floor(value), 200))
}

const getTree = async (projectId, userId) => {
  const url = `${fileServiceUrl}/tree/${projectId}`

  const response = await fetch(url, {
    headers: {
      "x-user-id": String(userId)
    },
    signal: AbortSignal.timeout(3500)
  })

  const text = await response.text()
  let data = {}
  try {
    data = text ? JSON.parse(text) : {}
  } catch (error) {
    data = { message: text }
  }

  if (!response.ok) {
    throw new Error(data?.message || `File service returned status ${response.status}`)
  }

  return Array.isArray(data) ? data : (Array.isArray(data?.tree) ? data.tree : [])
}

/**
 * Synchronizes project files to physical disk with multi-tier resilience:
 * 1. Primary: Fetches latest tree from File Service and writes to disk.
 * 2. Fallback: If File Service is waking up / restarting, checks active disk workspace.
 * 3. Fallback: If disk workspace is not yet populated, queries MongoDB directly via File model.
 * 4. Guarantee: Always ensures the workspace directory exists, resolves cwd, and NEVER throws.
 */
const syncProject = async (projectId, userId) => {
  console.log(`[Terminal Sync] Syncing project files for ${projectId}...`)
  let tree = null
  let syncSource = "service"

  try {
    tree = await getTree(projectId, userId)
    if (Array.isArray(tree) && tree.length > 0) {
      await syncTreeToDisk(projectId, tree)
    }
  } catch (treeErr) {
    console.warn(`[Terminal Sync] File Service unavailable (${treeErr.message}). Falling back to active disk / MongoDB...`)
    syncSource = "disk_fallback"
  }

  const workspaceRoot = getProjectWorkspace(projectId)
  const diskExists = fsSync.existsSync(workspaceRoot)
  const diskHasFiles = diskExists && (fsSync.readdirSync(workspaceRoot).filter(f => f !== ".git").length > 0)

  // If tree fetch failed and disk is empty or missing, try querying MongoDB directly
  if (!diskHasFiles) {
    try {
      const FileModel = mongoose.models.File || (await import("../file/models/file.model.js")).default
      if (FileModel && mongoose.connection.readyState === 1) {
        const files = await FileModel.find({ projectId, isDeleted: false }).lean().exec()
        if (files && files.length > 0) {
          const { buildTree } = await import("../file/utils/buildTree.js")
          const dbTree = buildTree(files)
          await syncTreeToDisk(projectId, dbTree)
          syncSource = "db_fallback"
        }
      }
    } catch (dbErr) {
      console.warn("[Terminal Sync] Direct DB query fallback warning:", dbErr.message)
    }
  }

  // Ensure physical workspace directory exists
  await ensureWorkspaceExists(projectId)

  // Resolve the canonical working directory containing package.json
  const cwd = await resolveWorkingDir(projectId)

  console.log(`[Terminal Sync] Workspace ready (source: ${syncSource}). Working directory resolved to: ${cwd}`)
  return {
    tree: tree || [],
    root: cwd,
    source: syncSource
  }
}

io.on("connection", (socket) => {
  console.log("[Terminal] Client Connected:", socket?.id)

  socket.on("terminal:init", async ({ projectId, userId, cols = 80, rows = 30 }) => {
    try {
      console.log(`[Terminal] Initializing terminal session for project ${projectId}, user ${userId}`)
      projectId = String(projectId).trim()
      userId = String(userId).trim()

      if (!projectId || !userId) {
        throw new Error("Project ID and User ID are required to initialize terminal.")
      }

      const existingSession = sessions.get(socket.id)
      if (existingSession) {
        try {
          existingSession.ptyProcess.kill()
        } catch (error) {}
        sessions.delete(socket.id)
      }

      cols = normaliseCols(cols)
      rows = normaliseRows(rows)

      // Allocate dedicated free port for this project dev server
      const allocatedPort = await allocateProjectPort(projectId)

      // Ensure files are synced to disk and working directory is verified
      const { root, source } = await syncProject(projectId, userId)

      // Verify package.json location
      const hasPackageJson = fsSync.existsSync(path.join(root, "package.json"))
      console.log(`[Terminal] Spawn cwd: ${root} (package.json present: ${hasPackageJson}, allocated port: ${allocatedPort}, sync source: ${source})`)

      const ptyProcess = spawnPty(
        SHELL,
        [],
        {
          name: "xterm-256color",
          cols,
          rows,
          cwd: root,
          env: {
            ...process.env,
            FORCE_COLOR: "1",
            TERM: "xterm-256color",
            PORT: String(allocatedPort),
            VITE_PORT: String(allocatedPort),
            HOST: "0.0.0.0",
            BROWSER: "none",
            NPM_CONFIG_COLOR: "always",
            NODE_OPTIONS: "--max-old-space-size=128",
            NPM_CONFIG_PROGRESS: "false",
            NPM_CONFIG_AUDIT: "false",
            NPM_CONFIG_FUND: "false",
            NPM_CONFIG_MAXSOCKETS: "3",
            NPM_CONFIG_PREFER_OFFLINE: "true"
          }
        }
      )

      ptyProcess.onData((data) => {
        send(socket, data)
      })

      ptyProcess.onExit(({ exitCode }) => {
        send(socket, `\r\n\x1b[90m[shell exited with code: ${exitCode}]\x1b[0m\r\n`)
        const session = sessions.get(socket.id)
        if (session?.ptyProcess === ptyProcess) {
          sessions.delete(socket.id)
        }
      })

      sessions.set(socket.id, {
        projectId,
        userId,
        cwd: root,
        port: allocatedPort,
        ptyProcess
      })

      socket.emit("terminal:ready", { 
        cols, 
        rows, 
        cwd: root, 
        port: allocatedPort,
        packageJsonExists: hasPackageJson 
      })

      // Send a helpful welcome banner informing the developer of the workspace state
      send(socket, `\r\n\x1b[32m✔ NexCode Workspace Connected\x1b[0m (CWD: ${root})\r\n`)
      if (source === "disk_fallback") {
        send(socket, `\x1b[90mℹ Workspace loaded from container disk.\x1b[0m\r\n`)
      }
      if (!hasPackageJson) {
        send(socket, `\x1b[33mℹ Note: package.json not detected yet. Prompt the AI Agent or create files in Explorer.\x1b[0m\r\n\r\n`)
      } else {
        send(socket, `\x1b[36mℹ Ready: Run 'npm install' then 'npm run dev' to preview.\x1b[0m\r\n\r\n`)
      }

    } catch (error) {
      console.error("[Terminal Init Error]:", error.message)
      send(socket, `\r\n\x1b[33m[Terminal Warning] ${error.message}\x1b[0m\r\n`)

      // Safety net: Always spawn a shell process so the developer is never locked out
      try {
        const fallbackCwd = getProjectWorkspace(projectId)
        await ensureWorkspaceExists(projectId)
        const fallbackPort = getProjectPort(projectId) || await allocateProjectPort(projectId)
        const ptyProcess = spawnPty(SHELL, [], {
          name: "xterm-256color",
          cols,
          rows,
          cwd: fallbackCwd,
          env: {
            ...process.env,
            FORCE_COLOR: "1",
            TERM: "xterm-256color",
            PORT: String(fallbackPort),
            VITE_PORT: String(fallbackPort),
            HOST: "0.0.0.0",
            BROWSER: "none",
            NPM_CONFIG_COLOR: "always",
            NODE_OPTIONS: "--max-old-space-size=128",
            NPM_CONFIG_PROGRESS: "false",
            NPM_CONFIG_AUDIT: "false",
            NPM_CONFIG_FUND: "false",
            NPM_CONFIG_MAXSOCKETS: "3",
            NPM_CONFIG_PREFER_OFFLINE: "true"
          }
        })
        ptyProcess.onData((data) => send(socket, data))
        ptyProcess.onExit(({ exitCode }) => {
          send(socket, `\r\n\x1b[90m[shell exited with code: ${exitCode}]\x1b[0m\r\n`)
          sessions.delete(socket.id)
        })
        sessions.set(socket.id, {
          projectId,
          userId,
          cwd: fallbackCwd,
          port: fallbackPort,
          ptyProcess
        })
        socket.emit("terminal:ready", {
          cols,
          rows,
          cwd: fallbackCwd,
          port: fallbackPort,
          packageJsonExists: fsSync.existsSync(path.join(fallbackCwd, "package.json"))
        })
        send(socket, `\x1b[32m✔ Connected in workspace directory\x1b[0m\r\n\r\n`)
      } catch (fatalSpawnErr) {
        send(socket, `\r\n\x1b[31m[Terminal Fatal] Could not spawn shell: ${fatalSpawnErr.message}\x1b[0m\r\n`)
      }
    }
  })

  socket.on("terminal:write", (data) => {
    const session = sessions.get(socket.id)
    if (!session) return
    session.ptyProcess.write(String(data))
  })

  socket.on("terminal:resize", ({ cols, rows }) => {
    const session = sessions.get(socket.id)
    if (!session) return
    cols = Number(cols)
    rows = Number(rows)

    if (!Number.isFinite(cols) || !Number.isFinite(rows)) return
    cols = normaliseCols(cols)
    rows = normaliseRows(rows)
    session.ptyProcess.resize(cols, rows)
  })

  socket.on("disconnect", () => {
    console.log("[Terminal] Client Disconnected:", socket?.id)
    const session = sessions.get(socket.id)
    if (session) {
      try {
        session.ptyProcess.kill()
      } catch {}
      sessions.delete(socket.id)
    }
  })
})

// Workspace Status & Sync Endpoints
app.get("/workspace/:projectId/status", async (req, res) => {
  try {
    const { projectId } = req.params
    const workspaceRoot = getProjectWorkspace(projectId)
    const exists = fsSync.existsSync(workspaceRoot)
    const cwd = exists ? await resolveWorkingDir(projectId) : workspaceRoot
    const packageJsonExists = fsSync.existsSync(path.join(cwd, "package.json"))
    const port = getProjectPort(projectId)
    const devServer = await getProjectDevServerStatus(projectId)

    return res.json({
      success: true,
      projectId,
      workspaceRoot,
      cwd,
      packageJsonExists,
      port,
      devServer
    })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

app.post("/workspace/:projectId/sync", async (req, res) => {
  try {
    const { projectId } = req.params
    const userId = req.headers["x-user-id"] || req.body?.userId
    if (!userId) {
      return res.status(401).json({ success: false, message: "User ID is required" })
    }

    const { root, source } = await syncProject(projectId, userId)
    return res.json({
      success: true,
      message: "Workspace successfully synchronized to disk",
      root,
      source,
      packageJsonExists: fsSync.existsSync(path.join(root, "package.json"))
    })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// Preview Status Endpoint
app.get("/preview/:projectId/status", async (req, res) => {
  try {
    const { projectId } = req.params
    const status = await getProjectDevServerStatus(projectId)
    return res.json({
      success: true,
      projectId,
      ...status
    })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

app.get("/health", (req, res) => {
  return res.json({
    success: true,
    status: "ok",
    service: "terminal",
    port,
    uptime: Math.round(process.uptime()),
    activeSessions: sessions.size
  })
})

server.listen(port, "0.0.0.0", () => {
  connectDb()
  console.log(`terminal service started at ${port}`)
})

process.on("uncaughtException", (err) => {
  console.error("[Terminal Uncaught Exception]:", err?.message || err)
})

process.on("unhandledRejection", (reason) => {
  console.error("[Terminal Unhandled Rejection]:", reason?.message || reason)
})