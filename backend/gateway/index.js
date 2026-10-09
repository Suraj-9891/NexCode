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
import { autoStartServices } from "./utils/serviceManager.js"
import http from "http"
import httpProxy from "http-proxy"

const port = process.env.PORT || 8000
const app = express()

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

app.get("/", (req, res) => {
    res.json({ message: "hello from NexCode gateway", status: "online" })
})

// Downstream Service Proxies
app.use("/api/auth", proxy(process.env.AUTH_SERVICE || "http://127.0.0.1:8001"))
app.use("/api/project", protect, proxyWithHeader(process.env.PROJECT_SERVICE || "http://127.0.0.1:8002"))
app.use("/api/file", protect, proxyWithHeader(process.env.FILE_SERVICE || "http://127.0.0.1:8008"))
app.use("/api/ai", protect, proxyWithHeader(process.env.AI_SERVICE || "http://127.0.0.1:8007"))
app.use("/api/terminal", protect, proxy(process.env.TERMINAL_SERVICE || "http://127.0.0.1:8009"))
app.use("/api/payment", protect, proxyWithHeader(process.env.PAYMENT_SERVICE || "http://127.0.0.1:8006"))
app.get("/api/me", protect, getCurrentUser)

const server = http.createServer(app)

// WebSocket Proxy for Terminal Service
const socketProxy = httpProxy.createProxyServer({
    target: process.env.TERMINAL_SERVICE || "http://127.0.0.1:8009",
    ws: true
})

socketProxy.on("error", (err, req, res) => {
    console.error("[Terminal Socket Proxy Error]:", err.message || err.code)
    if (res && res.writeHead && !res.headersSent) {
        res.writeHead(503, { "Content-Type": "application/json" })
        res.end(JSON.stringify({ message: "Terminal service unavailable" }))
    }
})

app.use("/socket.io", (req, res) => {
    req.url = req.originalUrl
    socketProxy.web(req, res, {
        target: process.env.TERMINAL_SERVICE || "http://127.0.0.1:8009"
    })
})

server.on("upgrade", (req, socket, head) => {
    if (req.url.startsWith("/socket.io")) {
        socketProxy.ws(req, socket, head, {
            target: process.env.TERMINAL_SERVICE || "http://127.0.0.1:8009"
        })
    }
})

server.listen(port, "0.0.0.0", async () => {
    console.log(`[Gateway] running on port ${port}`)
    await autoStartServices()
})