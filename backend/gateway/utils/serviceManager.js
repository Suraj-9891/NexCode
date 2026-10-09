import { spawn, execSync } from "child_process"
import path from "path"
import { fileURLToPath } from "url"
import net from "net"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Tests if the service responds to HTTP
const isServiceHealthy = async (port, healthPath = "/") => {
    try {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 2500)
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
const isPortOpen = (port) => {
    return new Promise((resolve) => {
        const socket = new net.Socket()
        socket.setTimeout(1000)
        socket.on("connect", () => {
            socket.destroy()
            resolve(true)
        })
        socket.on("timeout", () => {
            socket.destroy()
            resolve(false)
        })
        socket.on("error", () => {
            resolve(false)
        })
        socket.connect(port, "127.0.0.1")
    })
}

// Kills any stale/zombie process holding a port
const killStalePort = (port) => {
    try {
        if (process.platform === "win32") {
            const out = execSync(`netstat -ano | findstr :${port}`, { stdio: ["pipe", "pipe", "ignore"] }).toString()
            const lines = out.split("\n").filter(l => l.includes("LISTENING") || l.includes(`:${port}`))
            for (const line of lines) {
                const parts = line.trim().split(/\s+/)
                const pid = parts[parts.length - 1]
                if (pid && pid !== "0" && pid !== String(process.pid)) {
                    console.log(`[Service Manager] Terminating stale zombie process on port ${port} (PID ${pid})...`)
                    try {
                        execSync(`taskkill /F /PID ${pid}`, { stdio: "ignore" })
                    } catch {}
                }
            }
        }
    } catch {}
}

const services = [
    { name: "Auth Service", port: 8001, relPath: "../../services/auth", healthPath: "/" },
    { name: "Project Service", port: 8002, relPath: "../../services/project", healthPath: "/" },
    { name: "File Service", port: 8008, relPath: "../../services/file", healthPath: "/health" },
    { name: "AI Service", port: 8007, relPath: "../../services/ai", healthPath: "/health" },
    { name: "Terminal Service", port: 8009, relPath: "../../services/terminal", healthPath: "/health" },
    { name: "Payment Service", port: 8006, relPath: "../../services/payment", healthPath: "/" },
]

const spawnedChildren = []

export const autoStartServices = async () => {
    for (const service of services) {
        try {
            // Check if service is already healthy and responding
            const healthy = await isServiceHealthy(service.port, service.healthPath)
            if (healthy) {
                console.log(`[Service Manager] ${service.name} is healthy and responding on port ${service.port}`)
                continue
            }

            // If a port is occupied, a process (e.g. user terminal with npm run dev) is already running.
            // Do NOT kill it, as it may be actively connecting to DB or handling requests.
            const portBusy = await isPortOpen(service.port)
            if (portBusy) {
                console.log(`[Service Manager] ${service.name} is already running on port ${service.port} (skipping spawn)`)
                continue
            }

            console.log(`[Service Manager] Starting fresh ${service.name} on port ${service.port}...`)
            const cwd = path.resolve(__dirname, service.relPath)
            const scriptPath = path.join(cwd, "index.js")

            // Critical: Override PORT with the service's designated port so it doesn't inherit Gateway's 8000
            const childEnv = { ...process.env, PORT: String(service.port) }

            const child = spawn(process.execPath, ["--max-old-space-size=64", scriptPath], {
                cwd,
                env: childEnv,
                stdio: "inherit"
            })

            spawnedChildren.push(child)

            child.on("error", (err) => {
                console.error(`[Service Manager] Failed to spawn ${service.name}:`, err.message)
            })

            child.on("exit", (code) => {
                if (code !== 0 && code !== null) {
                    console.error(`[Service Manager] ${service.name} exited with code ${code}`)
                }
            })

            // Poll until the service responds to /health
            let isReady = false
            for (let i = 0; i < 20; i++) {
                await new Promise(r => setTimeout(r, 400))
                if (await isServiceHealthy(service.port, service.healthPath)) {
                    isReady = true
                    break
                }
            }

            if (isReady) {
                console.log(`[Service Manager] ${service.name} is now ready on port ${service.port}`)
            } else {
                console.log(`[Service Manager] ${service.name} started on port ${service.port}`)
            }
        } catch (error) {
            console.error(`[Service Manager] Error managing ${service.name}:`, error.message)
        }
    }
}

const cleanup = () => {
    for (const child of spawnedChildren) {
        try {
            child.kill()
        } catch {}
    }
}

process.on("SIGINT", () => { cleanup(); process.exit(); })
process.on("SIGTERM", () => { cleanup(); process.exit(); })
process.on("exit", cleanup)
