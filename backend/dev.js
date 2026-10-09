import { spawn } from "child_process"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const services = [
  { name: "gateway", dir: "gateway", color: "\x1b[36m" },
  { name: "auth", dir: "services/auth", color: "\x1b[32m" },
  { name: "project", dir: "services/project", color: "\x1b[34m" },
  { name: "file", dir: "services/file", color: "\x1b[35m" },
  { name: "ai", dir: "services/ai", color: "\x1b[31m" },
  { name: "terminal", dir: "services/terminal", color: "\x1b[33m" },
  { name: "payment", dir: "services/payment", color: "\x1b[32m" },
]

console.log("\x1b[1m\x1b[32m[VertexAI] Starting all microservices...\x1b[0m\n")

const isWin = process.platform === "win32"
const npmCmd = isWin ? "npm.cmd" : "npm"

const children = []

services.forEach(({ name, dir, color }) => {
  const cwd = path.join(__dirname, dir)
  const child = spawn(npmCmd, ["run", "dev"], {
    cwd,
    shell: true,
    env: { ...process.env, FORCE_COLOR: "1" }
  })

  children.push(child)

  const prefix = `${color}[${name}]\x1b[0m `

  child.stdout.on("data", (data) => {
    const text = data.toString()
    process.stdout.write(text.split("\n").map(l => l ? `${prefix}${l}` : "").join("\n"))
  })

  child.stderr.on("data", (data) => {
    const text = data.toString()
    process.stderr.write(text.split("\n").map(l => l ? `${prefix}${l}` : "").join("\n"))
  })

  child.on("close", (code) => {
    console.log(`${prefix} exited with code ${code}`)
  })
})

const cleanup = () => {
  console.log("\n[VertexAI] Stopping all services...")
  children.forEach(child => {
    try {
      if (isWin) {
        spawn("taskkill", ["/pid", child.pid, "/f", "/t"])
      } else {
        child.kill()
      }
    } catch {}
  })
  process.exit()
}

process.on("SIGINT", cleanup)
process.on("SIGTERM", cleanup)
