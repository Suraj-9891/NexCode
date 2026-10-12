import { spawn, execSync } from "child_process"
import path from "path"
import { fileURLToPath } from "url"
import net from "net"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Tests if the service responds to HTTP
export const isServiceHealthy = async (port, healthPath = "/") => {
    try {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 2000)
        const res = await fetch(`http://127.0.0.1:${port}${healthPath}`, {
            signal: controller.signal
        })
        clearTimeout(timer)
        return res.ok || res.status < 500
    } catch {
        return false
    }
}

// Tests if a port is currently open at TCP level
export const isPortOpen = (port) => {
    return new Promise((resolve) => {
        const socket = new net.Socket()
        socket.setTimeout(800)
        socket.once("connect", () => {
            socket.destroy()
            resolve(true)
        })
        socket.once("timeout", () => {
            socket.destroy()
            resolve(false)
        })
        socket.once("error", () => {
            resolve(false)
        })
        socket.connect(port, "127.0.0.1")
    })
}

// Resolves configured terminal port (supports TERMINAL_PORT or parses TERMINAL_SERVICE env)
export const getTerminalPort = () => {
    if (process.env.TERMINAL_PORT) {
        const p = Number(process.env.TERMINAL_PORT)
        if (Number.isFinite(p) && p > 0) return p
    }
    if (process.env.TERMINAL_SERVICE) {
        try {
            const url = new URL(process.env.TERMINAL_SERVICE)
            const p = Number(url.port)
            if (Number.isFinite(p) && p > 0) return p
        } catch {}
    }
    return 8009
}

// Service registry definition
export const getServiceDefinitions = () => {
    const terminalPort = getTerminalPort()
    return [
        { name: "Auth Service", port: 8001, relPath: "../../services/auth", healthPath: "/" },
        { name: "Project Service", port: 8002, relPath: "../../services/project", healthPath: "/" },
        { name: "File Service", port: 8008, relPath: "../../services/file", healthPath: "/health" },
        { name: "AI Service", port: 8007, relPath: "../../services/ai", healthPath: "/health" },
        { name: "Terminal Service", port: terminalPort, relPath: "../../services/terminal", healthPath: "/health" },
        { name: "Payment Service", port: 8006, relPath: "../../services/payment", healthPath: "/" },
    ]
}

// State tracking for supervisor
const supervisedProcesses = new Map() // service.name -> { child, restartCount, lastRestart }
let isShuttingDown = false
let watchdogInterval = null

/**
 * Spawns an individual microservice child process with supervisor monitoring.
 */
export const spawnService = async (service) => {
    if (isShuttingDown) return null

    // Check if service is already healthy and responding
    const healthy = await isServiceHealthy(service.port, service.healthPath)
    if (healthy) {
        console.log(`[Supervisor] ${service.name} is already healthy on port ${service.port}`)
        return null
    }

    const cwd = path.resolve(__dirname, service.relPath)
    const scriptPath = path.join(cwd, "index.js")

    console.log(`[Supervisor] Starting ${service.name} on port ${service.port}...`)

    const childEnv = { 
        ...process.env, 
        PORT: String(service.port),
        TERMINAL_PORT: String(getTerminalPort()),
        FILE_SERVICE_URL: `http://127.0.0.1:8008`,
        TERMINAL_SERVICE: `http://127.0.0.1:${getTerminalPort()}`
    }

    // Allocate reasonable memory (256MB instead of suffocating 64MB)
    const child = spawn(process.execPath, ["--max-old-space-size=256", scriptPath], {
        cwd,
        env: childEnv,
        stdio: "inherit"
    })

    const procInfo = supervisedProcesses.get(service.name) || { restartCount: 0 }
    procInfo.child = child
    procInfo.lastRestart = Date.now()
    supervisedProcesses.set(service.name, procInfo)

    child.on("error", (err) => {
        console.error(`[Supervisor Error] Failed to run ${service.name}:`, err.message)
    })

    child.on("exit", async (code, signal) => {
        if (isShuttingDown) return
        console.warn(`[Supervisor Warning] ${service.name} stopped (code: ${code}, signal: ${signal}).`)

        procInfo.child = null
        procInfo.restartCount = (procInfo.restartCount || 0) + 1

        // Exponential backoff up to 10s
        const backoff = Math.min(1000 * Math.pow(1.5, Math.min(procInfo.restartCount, 6)), 10000)
        console.log(`[Supervisor] Auto-restarting ${service.name} in ${Math.round(backoff)}ms (restart #${procInfo.restartCount})...`)

        setTimeout(async () => {
            if (!isShuttingDown) {
                await spawnService(service)
            }
        }, backoff)
    })

    // Wait until service responds to health check (up to 12 seconds)
    for (let i = 0; i < 24; i++) {
        await new Promise(r => setTimeout(r, 500))
        if (await isServiceHealthy(service.port, service.healthPath)) {
            console.log(`[Supervisor] ✔ ${service.name} is online and ready on port ${service.port}`)
            // Reset restart count on stable boot
            procInfo.restartCount = 0
            return child
        }
    }

    console.log(`[Supervisor] ℹ ${service.name} spawned on port ${service.port} (pending health response)`)
    return child
}

/**
 * Ensures a specific microservice is alive and healthy.
 * Used for on-demand revival when a client connects to /socket.io or /api/terminal.
 */
export const ensureServiceHealthy = async (serviceName = "Terminal Service") => {
    const services = getServiceDefinitions()
    const targetService = services.find(s => s.name === serviceName)
    if (!targetService) return false

    const healthy = await isServiceHealthy(targetService.port, targetService.healthPath)
    if (healthy) return true

    console.log(`[Supervisor On-Demand] ${targetService.name} is down. Reviving immediately...`)
    await spawnService(targetService)

    // Wait for readiness
    for (let i = 0; i < 15; i++) {
        await new Promise(r => setTimeout(r, 300))
        if (await isServiceHealthy(targetService.port, targetService.healthPath)) {
            return true
        }
    }

    return await isServiceHealthy(targetService.port, targetService.healthPath)
}

/**
 * Boots all microservices at gateway startup and enables the supervisor watchdog.
 */
export const autoStartServices = async () => {
    const services = getServiceDefinitions()
    console.log("[Supervisor] Booting all microservices under supervisor...")

    for (const service of services) {
        try {
            await spawnService(service)
        } catch (error) {
            console.error(`[Supervisor] Error starting ${service.name}:`, error.message)
        }
    }

    // Start 25-second watchdog
    if (!watchdogInterval) {
        watchdogInterval = setInterval(async () => {
            if (isShuttingDown) return
            const currentServices = getServiceDefinitions()
            for (const svc of currentServices) {
                try {
                    const ok = await isServiceHealthy(svc.port, svc.healthPath)
                    if (!ok) {
                        console.warn(`[Supervisor Watchdog] ${svc.name} is unresponsive on port ${svc.port}. Reviving...`)
                        await spawnService(svc)
                    }
                } catch {}
            }
        }, 25000)
    }
}

const cleanup = () => {
    isShuttingDown = true
    if (watchdogInterval) clearInterval(watchdogInterval)
    console.log("[Supervisor] Shutting down child services...")
    for (const [name, info] of supervisedProcesses.entries()) {
        try {
            if (info.child) {
                info.child.kill()
            }
        } catch {}
    }
}

process.on("SIGINT", () => { cleanup(); process.exit(0); })
process.on("SIGTERM", () => { cleanup(); process.exit(0); })
process.on("exit", cleanup)
