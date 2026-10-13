import express from "express"
import dotenv from "dotenv"
dotenv.config()
import cors from "cors"
import cookieParser from "cookie-parser"
import morgan from "morgan"
import proxy from "express-http-proxy"
import { protect } from "./middleware/protect.js"
import { getCurrentUser } from "./controllers/user.controller.js"
import { proxyWithHeader } from "./utils/proxyWithHeader.js"
import { autoStartServices, ensureServiceHealthy, getTerminalPort, isServiceHealthy } from "./utils/serviceManager.js"
import { getProjectDevServerStatus, getProjectPort } from "../shared/workspace/portManager.js"
import { 
    startProjectDevServer, 
    stopProjectDevServer, 
    getDevServerLogs, 
    getDevServerState 
} from "../shared/workspace/devServerManager.js"
import http from "http"
import httpProxy from "http-proxy"

const port = process.env.PORT || 8000
const app = express()

const getTerminalTarget = () => {
    const raw = process.env.TERMINAL_SERVICE
    if (raw && !raw.includes("onrender.com") && !raw.includes("vercel.app") && (raw.startsWith("http://127.0.0.1") || raw.startsWith("http://localhost"))) {
        return raw
    }
    return `http://127.0.0.1:${getTerminalPort()}`
}

// Trust reverse proxy for HTTPS cookie handling on Render
app.set("trust proxy", 1)

// Dynamic CORS origin resolver (handles Vercel domains, preview deployments & local development)
const rawFrontendUrl = process.env.FRONTEND_URL || "http://localhost:5173"
const cleanFrontendUrl = rawFrontendUrl.replace(/\/+$/, "")

const allowedOrigins = [
    cleanFrontendUrl,
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173"
]

const corsOptions = {
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps, curl, cron jobs)
        if (!origin) return callback(null, true)
        
        const cleanOrigin = origin.replace(/\/+$/, "")
        if (
            allowedOrigins.includes(cleanOrigin) ||
            cleanOrigin.endsWith(".vercel.app") ||
            cleanOrigin.includes("localhost")
        ) {
            return callback(null, true)
        }
        return callback(null, true) // Permissive for production web IDE with credentials
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-user-id", "Cookie", "x-session-id"]
}

app.use(cors(corsOptions))
app.use(cookieParser())
app.use(morgan("dev"))

// Keep-alive health check endpoint for cron-job.org and platform monitors
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        service: "gateway",
        timestamp: new Date().toISOString()
    })
})

// Dedicated Terminal Health & Diagnostic check (supports frontend connection check & supervisor probe)
app.get("/api/terminal/health", async (req, res) => {
    try {
        const terminalPort = getTerminalPort()
        let isHealthy = await isServiceHealthy(terminalPort, "/health")
        if (!isHealthy) {
            // Attempt on-demand revival
            await ensureServiceHealthy("Terminal Service")
            isHealthy = await isServiceHealthy(terminalPort, "/health")
        }
        res.status(isHealthy ? 200 : 503).json({
            status: isHealthy ? "ok" : "offline",
            service: "terminal",
            port: terminalPort,
            target: getTerminalTarget(),
            timestamp: new Date().toISOString()
        })
    } catch (err) {
        res.status(503).json({ status: "error", message: err.message })
    }
})

app.get("/", (req, res) => {
    res.json({ message: "hello from NexCode gateway", status: "online" })
})

// Preview Status & Dev Server Management Endpoints
app.get("/api/preview/:projectId/status", async (req, res) => {
    try {
        const { projectId } = req.params
        const status = await getDevServerState(projectId)
        return res.json({
            success: true,
            projectId,
            ...status
        })
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message })
    }
})

app.post("/api/preview/:projectId/start", async (req, res) => {
    try {
        const { projectId } = req.params
        const result = await startProjectDevServer(projectId)
        return res.json(result)
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message })
    }
})

app.post("/api/preview/:projectId/stop", async (req, res) => {
    try {
        const { projectId } = req.params
        const result = await stopProjectDevServer(projectId)
        return res.json(result)
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message })
    }
})

app.get("/api/preview/:projectId/logs", (req, res) => {
    try {
        const { projectId } = req.params
        const logs = getDevServerLogs(projectId)
        return res.json({ success: true, logs })
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message })
    }
})

// Downstream Service Proxies
app.use("/api/auth", proxy(process.env.AUTH_SERVICE || "http://127.0.0.1:8001"))
app.use("/api/project", protect, proxyWithHeader(process.env.PROJECT_SERVICE || "http://127.0.0.1:8002"))
app.use("/api/file", protect, proxyWithHeader(process.env.FILE_SERVICE || "http://127.0.0.1:8008"))
app.use("/api/ai", protect, proxyWithHeader(process.env.AI_SERVICE || "http://127.0.0.1:8007"))
app.use("/api/terminal", protect, proxy(() => getTerminalTarget()))
app.use("/api/payment", protect, proxyWithHeader(process.env.PAYMENT_SERVICE || "http://127.0.0.1:8006"))
app.get("/api/me", protect, getCurrentUser)

const resolveAllowedOrigin = (req) => {
    const origin = req?.headers?.origin
    if (origin) {
        const clean = origin.replace(/\/+$/, "")
        if (
            allowedOrigins.includes(clean) ||
            clean.endsWith(".vercel.app") ||
            clean.includes("localhost")
        ) {
            return clean
        }
        return clean // In production web IDE, mirror the requesting origin with credentials
    }
    return cleanFrontendUrl || "http://localhost:5173"
}

const server = http.createServer(app)

// WebSocket Proxy for Terminal Service
const socketProxy = httpProxy.createProxyServer({
    target: getTerminalTarget(),
    ws: true,
    changeOrigin: true
})

socketProxy.on("error", (err, req, res) => {
    console.error("[Terminal Socket Proxy Error]:", err.message || err.code)
    if (res && res.writeHead && !res.headersSent) {
        const allowedOrigin = resolveAllowedOrigin(req)
        res.writeHead(503, { 
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": allowedOrigin,
            "Access-Control-Allow-Credentials": "true",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization, x-user-id, x-session-id"
        })
        res.end(JSON.stringify({ 
            message: "Terminal service initializing or waking up",
            retryAfter: 2
        }))
    } else if (res && typeof res.end === "function" && !res.headersSent) {
        res.end()
    }
})

// Unified /socket.io route handling both HTTP preflight OPTIONS and polling/upgrade proxy
app.use("/socket.io", async (req, res) => {
    req.url = req.originalUrl
    const terminalPort = getTerminalPort()
    const allowedOrigin = resolveAllowedOrigin(req)
    
    // Add CORS headers to response preemptively
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin)
    res.setHeader("Access-Control-Allow-Credentials", "true")
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-user-id, x-session-id")

    // Handle preflight OPTIONS immediately without requiring child service
    if (req.method === "OPTIONS") {
        return res.status(204).end()
    }

    let isHealthy = await isServiceHealthy(terminalPort, "/health")
    if (!isHealthy) {
        // Wait up to 3 seconds for on-demand revival
        await ensureServiceHealthy("Terminal Service").catch(() => {})
        isHealthy = await isServiceHealthy(terminalPort, "/health")
    }

    if (!isHealthy) {
        return res.status(503).json({
            message: "Terminal service initializing or waking up",
            retryAfter: 2
        })
    }

    socketProxy.web(req, res, {
        target: getTerminalTarget()
    })
})

// Live Preview Reverse Proxy
const previewProxy = httpProxy.createProxyServer({
    ws: true,
    changeOrigin: true
})

previewProxy.on("error", (err, req, res) => {
    console.warn("[Preview Proxy Warning]:", err.message || err.code)
    if (res && res.writeHead && !res.headersSent) {
        res.writeHead(502, { "Content-Type": "text/html; charset=utf-8" })
        res.end(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>Preview Server Not Ready</title>
                <style>
                    body {
                        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                        background: #09090d;
                        color: #e4e4e7;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        height: 100vh;
                        margin: 0;
                    }
                    .card {
                        text-align: center;
                        max-width: 420px;
                        padding: 32px 24px;
                        border: 1px solid rgba(255,255,255,0.08);
                        border-radius: 16px;
                        background: #111116;
                        box-shadow: 0 20px 40px rgba(0,0,0,0.5);
                    }
                    .icon {
                        width: 48px;
                        height: 48px;
                        margin: 0 auto 16px;
                        border-radius: 12px;
                        background: rgba(99, 102, 241, 0.1);
                        color: #818cf8;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 24px;
                    }
                    h3 { color: #f8fafc; margin: 0 0 8px; font-size: 16px; }
                    p { font-size: 13px; color: #71717a; line-height: 1.5; margin: 0 0 16px; }
                    code {
                        background: rgba(255,255,255,0.06);
                        padding: 4px 8px;
                        border-radius: 6px;
                        color: #a5b4fc;
                        font-family: monospace;
                        font-size: 12.5px;
                    }
                </style>
            </head>
            <body>
                <div class="card">
                    <div class="icon">⚡</div>
                    <h3>Development Server Offline</h3>
                    <p>Start the project development server by running the dev command in the integrated terminal:</p>
                    <p><code>npm run dev</code></p>
                </div>
            </body>
            </html>
        `)
    }
})

// Preview Route Handler (handles /preview/:projectId and subpaths)
app.use(async (req, res, next) => {
    // 1. Direct preview URL: /preview/:projectId(/...)
    const previewMatch = req.url.match(/^\/preview\/([^/?#]+)(.*)/)
    if (previewMatch) {
        const projectId = previewMatch[1]
        const subPath = previewMatch[2] || "/"
        const status = await getProjectDevServerStatus(projectId)

        if (!status.running) {
            // Not running: return friendly 502 page
            previewProxy.emit("error", new Error("Dev server offline"), req, res)
            return
        }

        req.url = subPath
        previewProxy.web(req, res, {
            target: `http://127.0.0.1:${status.port}`
        })
        return
    }

    // 2. Referer-based sub-resource routing (for assets fetched by iframe e.g. /src/main.jsx, /@vite/client)
    const referer = req.headers.referer || ""
    const refererMatch = referer.match(/\/preview\/([^/?#]+)/)
    if (refererMatch && !req.url.startsWith("/api") && !req.url.startsWith("/socket.io") && req.url !== "/health" && req.url !== "/") {
        const projectId = refererMatch[1]
        const port = getProjectPort(projectId) || 5173
        previewProxy.web(req, res, {
            target: `http://127.0.0.1:${port}`
        })
        return
    }

    next()
})

// WebSocket Upgrade Handler for Terminal and Vite HMR
server.on("upgrade", async (req, socket, head) => {
    socket.on("error", (err) => {
        console.warn("[Client WS Socket Warning]:", err.message)
    })

    // 1. Terminal Socket.IO
    if (req.url.startsWith("/socket.io")) {
        if (socket.destroyed || !socket.writable) return
        const terminalPort = getTerminalPort()

        let isHealthy = await isServiceHealthy(terminalPort, "/health")
        if (!isHealthy) {
            console.log("[Gateway WebSocket Upgrade] Terminal Service waking up...")
            await ensureServiceHealthy("Terminal Service").catch(() => {})
            isHealthy = await isServiceHealthy(terminalPort, "/health")
        }

        if (!isHealthy || socket.destroyed || !socket.writable) {
            if (!socket.destroyed && socket.writable) {
                socket.write("HTTP/1.1 503 Service Unavailable\r\nRetry-After: 2\r\nConnection: close\r\n\r\n")
                socket.destroy()
            }
            return
        }

        try {
            socketProxy.ws(req, socket, head, {
                target: getTerminalTarget()
            })
        } catch (wsErr) {
            console.warn("[Gateway Terminal WS Proxy Warning]:", wsErr.message)
            if (!socket.destroyed) {
                try { socket.destroy() } catch {}
            }
        }
        return
    }

    // 2. Vite HMR under /preview/:projectId
    const previewMatch = req.url.match(/^\/preview\/([^/?#]+)(.*)/)
    if (previewMatch) {
        const projectId = previewMatch[1]
        const port = getProjectPort(projectId) || 5173
        req.url = previewMatch[2] || "/"
        previewProxy.ws(req, socket, head, {
            target: `http://127.0.0.1:${port}`
        })
        return
    }

    // 3. Vite HMR connected with Referer
    const referer = req.headers.referer || ""
    const refererMatch = referer.match(/\/preview\/([^/?#]+)/)
    if (refererMatch) {
        const projectId = refererMatch[1]
        const port = getProjectPort(projectId) || 5173
        previewProxy.ws(req, socket, head, {
            target: `http://127.0.0.1:${port}`
        })
        return
    }

    socket.destroy()
})

server.listen(port, "0.0.0.0", async () => {
    console.log(`[Gateway] running on port ${port}`)
    await autoStartServices()
})

process.on("uncaughtException", (err) => {
    console.error("[Gateway Uncaught Exception]:", err?.message || err)
})

process.on("unhandledRejection", (reason) => {
    console.error("[Gateway Unhandled Rejection]:", reason?.message || reason)
})