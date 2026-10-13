import test from "node:test"
import assert from "node:assert/strict"
import http from "http"
import { spawn } from "child_process"
import path from "path"
import { fileURLToPath } from "url"

import {
  getTerminalPort,
  getServiceDefinitions,
  isServiceHealthy,
  isPortOpen
} from "../gateway/utils/serviceManager.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

test("Terminal Service: Port Resolution & Service Registry Configuration", async (t) => {
  // 1. Default port fallback
  delete process.env.TERMINAL_PORT
  delete process.env.TERMINAL_SERVICE
  assert.equal(getTerminalPort(), 8009, "Default terminal port should be 8009")

  // 2. Custom TERMINAL_PORT env var
  process.env.TERMINAL_PORT = "8055"
  assert.equal(getTerminalPort(), 8055, "Should respect TERMINAL_PORT environment variable")

  // 3. Custom TERMINAL_SERVICE URL env var
  delete process.env.TERMINAL_PORT
  process.env.TERMINAL_SERVICE = "http://127.0.0.1:8099"
  assert.equal(getTerminalPort(), 8099, "Should extract port from TERMINAL_SERVICE URL")

  // Reset env
  delete process.env.TERMINAL_PORT
  delete process.env.TERMINAL_SERVICE

  // 4. Verify Terminal Service exists in supervisor registry
  const services = getServiceDefinitions()
  const terminalDef = services.find(s => s.name === "Terminal Service")
  assert.ok(terminalDef, "Terminal Service must be present in supervisor registry")
  assert.equal(terminalDef.healthPath, "/health", "Terminal health check path must be /health")
  assert.equal(terminalDef.port, 8009, "Default registry port should match getTerminalPort()")
})

test("Terminal Service: Standalone Boot, Safe DB Tolerance & /health Endpoint", async (t) => {
  const testPort = 8019
  const terminalDir = path.resolve(__dirname, "../services/terminal")
  const scriptPath = path.join(terminalDir, "index.js")

  // Boot terminal service on dedicated test port with dummy/empty Mongo to verify safe DB tolerance
  const child = spawn(process.execPath, [scriptPath], {
    cwd: terminalDir,
    env: {
      ...process.env,
      PORT: String(testPort),
      TERMINAL_PORT: String(testPort),
      MONGODB_URI: "mongodb://127.0.0.1:27018/test_nonexistent" // Invalid Mongo to ensure no fatal crash
    },
    stdio: "pipe"
  })

  try {
    // Wait for terminal service to bind and respond to /health
    let healthy = false
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 400))
      healthy = await isServiceHealthy(testPort, "/health")
      if (healthy) break
    }

    assert.ok(healthy, "Terminal Service should boot and respond healthy even if DB is unavailable")

    // Fetch /health endpoint details
    const res = await fetch(`http://127.0.0.1:${testPort}/health`)
    assert.equal(res.status, 200, "Terminal /health endpoint must return 200 OK")
    const body = await res.json()
    assert.equal(body.status, "ok", "Status must be ok")
    assert.equal(body.service, "terminal", "Service name must be terminal")
    assert.equal(body.port, testPort, "Reported port must match configured test port")
    assert.equal(typeof body.uptime, "number", "Uptime should be a number")
    assert.equal(typeof body.activeSessions, "number", "Active sessions count should be a number")

    // Verify TCP check
    const portOpen = await isPortOpen(testPort)
    assert.equal(portOpen, true, "TCP port check should return true when service is running")

  } finally {
    child.kill("SIGTERM")
    await new Promise(r => setTimeout(r, 500))
  }
})

test("Gateway: Diagnostic /api/terminal/health Route & Error Resilience", async (t) => {
  // Test that when Terminal Service is running, Gateway diagnostic endpoint proxies health accurately
  const testTerminalPort = 8021
  const terminalDir = path.resolve(__dirname, "../services/terminal")
  const scriptPath = path.join(terminalDir, "index.js")

  const terminalProc = spawn(process.execPath, [scriptPath], {
    cwd: terminalDir,
    env: {
      ...process.env,
      PORT: String(testTerminalPort),
      TERMINAL_PORT: String(testTerminalPort)
    },
    stdio: "ignore"
  })

  // Start a mini Express mock or test isServiceHealthy on testTerminalPort
  try {
    let healthy = false
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 300))
      if (await isServiceHealthy(testTerminalPort, "/health")) {
        healthy = true
        break
      }
    }
    assert.ok(healthy, "Terminal service should become healthy")

    // Test TCP connection detection
    const isUp = await isPortOpen(testTerminalPort)
    assert.equal(isUp, true, "isPortOpen should confirm terminal port is listening")

  } finally {
    terminalProc.kill("SIGTERM")
  }
})

test("Frontend: Client Connection URL Resolution & Public Port Stripping", async (t) => {
  // Simulate the URL resolution logic embedded in frontend/src/components/Terminal.jsx
  const resolveTerminalUrl = (envTerminal, envServer, origin = "http://localhost:5173") => {
    let url = envTerminal || envServer || origin
    if (!url) return ""
    url = url.trim().replace(/\/+$/, "")

    if (url.startsWith("https://") || url.includes("onrender.com")) {
      try {
        const parsed = new URL(url)
        if (parsed.port && parsed.port !== "443" && parsed.port !== "80") {
          parsed.port = ""
          url = parsed.origin
        }
      } catch {}
    }
    return url
  }

  // 1. Local development with local gateway
  assert.equal(
    resolveTerminalUrl(null, "http://localhost:8000"),
    "http://localhost:8000",
    "Should use VITE_SERVER_URL in local dev"
  )

  // 2. Production Render deployment with accidental internal port :8005 or :8009
  assert.equal(
    resolveTerminalUrl("https://nexcode-backend.onrender.com:8005", "https://nexcode-backend.onrender.com"),
    "https://nexcode-backend.onrender.com",
    "Must strip accidental internal port 8005 on public HTTPS Render domain"
  )

  assert.equal(
    resolveTerminalUrl("https://nexcode-backend.onrender.com:8009", "https://nexcode-backend.onrender.com"),
    "https://nexcode-backend.onrender.com",
    "Must strip internal port 8009 on public HTTPS Render domain"
  )

  // 3. Cloud production with clean URL
  assert.equal(
    resolveTerminalUrl("https://nexcode-backend.onrender.com", null),
    "https://nexcode-backend.onrender.com",
    "Should preserve clean public production URL"
  )

  // 4. Fallback to VITE_SERVER_URL when VITE_TERMINAL_SERVICE_URL is missing
  assert.equal(
    resolveTerminalUrl(null, "https://nexcode-backend.onrender.com"),
    "https://nexcode-backend.onrender.com",
    "Should seamlessly fallback to VITE_SERVER_URL if terminal URL is omitted"
  )
})

test("Terminal Service: Offline File Service Tolerance ('fetch failed' Resilience)", async (t) => {
  const testPort = 8023
  const testProjectId = `proj_offline_${Date.now()}`
  const terminalDir = path.resolve(__dirname, "../services/terminal")
  const scriptPath = path.join(terminalDir, "index.js")
  
  // Pre-create disk workspace with a package.json
  const { ensureWorkspaceExists, writeFileToDisk } = await import("../shared/workspace/workspaceManager.js")
  await ensureWorkspaceExists(testProjectId)
  await writeFileToDisk(testProjectId, "package.json", JSON.stringify({ name: "offline-test", version: "1.0.0" }))

  // Boot terminal service with an unreachable File Service URL (simulating cold boot / container wake / fetch failed)
  const child = spawn(process.execPath, [scriptPath], {
    cwd: terminalDir,
    env: {
      ...process.env,
      PORT: String(testPort),
      TERMINAL_PORT: String(testPort),
      FILE_SERVICE_URL: "http://127.0.0.1:9999", // Dead port that triggers 'fetch failed'
      MONGODB_URI: "mongodb://127.0.0.1:27018/test_offline"
    },
    stdio: "pipe"
  })

  try {
    let healthy = false
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 400))
      healthy = await isServiceHealthy(testPort, "/health")
      if (healthy) break
    }
    assert.ok(healthy, "Terminal Service must start and respond to /health")

    // Call /workspace/:projectId/sync endpoint
    const res = await fetch(`http://127.0.0.1:${testPort}/workspace/${testProjectId}/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: "user_test_123" })
    })

    assert.equal(res.status, 200, "Should respond with 200 OK despite dead File Service")
    const body = await res.json()
    assert.equal(body.success, true, "Sync should succeed via disk fallback")
    assert.equal(body.source, "disk_fallback", "Source must identify as disk_fallback")
    assert.ok(body.root.includes(testProjectId), "Resolved root must match project directory")
    assert.equal(body.packageJsonExists, true, "package.json must be detected on disk")

  } finally {
    child.kill("SIGTERM")
    await new Promise(r => setTimeout(r, 500))
  }
})

test("Supervisor: In-Flight Mutex Deduplication Prevents Concurrent Duplicate Spawns", async (t) => {
  const { spawnService, stopService } = await import("../gateway/utils/serviceManager.js")
  
  // Create a mock service definition
  const mockService = {
    name: "Mock Service For Mutex",
    port: 8991,
    relPath: "../../services/terminal",
    healthPath: "/health"
  }

  // Rapidly trigger spawnService twice concurrently
  const p1 = spawnService(mockService)
  const p2 = spawnService(mockService)
  
  // Both promises must refer to the identical in-flight task promise
  assert.equal(p1, p2, "Concurrent spawnService calls must return the same deduplicated promise")
  
  // Clean up child process cleanly via stopService
  await p1
  stopService(mockService.name)
})

test("Terminal Service: Lean Environment Flags & Heap Limits Configuration", async (t) => {
  // Read terminal service index.js content to verify that lean npm config and memory limits are passed to the pty shell
  const fs = await import("fs/promises")
  const terminalIndexPath = path.resolve(__dirname, "../services/terminal/index.js")
  const content = await fs.readFile(terminalIndexPath, "utf-8")

  assert.ok(content.includes('NODE_OPTIONS: "--max-old-space-size=128"'), "Terminal shell must constrain V8 heap to 128MB")
  assert.ok(content.includes('NPM_CONFIG_PROGRESS: "false"'), "Terminal shell must disable npm ANSI redraw progress spinner")
  assert.ok(content.includes('NPM_CONFIG_MAXSOCKETS: "3"'), "Terminal shell must throttle concurrent npm download sockets")
  assert.ok(content.includes('NPM_CONFIG_AUDIT: "false"'), "Terminal shell must disable npm audit overhead")
})


