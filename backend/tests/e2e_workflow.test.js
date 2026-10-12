import test from "node:test"
import assert from "node:assert/strict"
import path from "path"
import fs from "fs/promises"
import fsSync from "fs"
import http from "http"
import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)

import {
  ensureWorkspaceExists,
  syncTreeToDisk,
  resolveWorkingDir,
  getProjectWorkspace
} from "../shared/workspace/workspaceManager.js"

import {
  allocateProjectPort,
  getProjectDevServerStatus,
  releaseProjectPort
} from "../shared/workspace/portManager.js"

test("End-to-End Complete Workflow: Project Creation -> AI File Generation -> npm install -> Dev Server -> Preview", async () => {
  const projectId = "e2e_flow_" + Date.now()
  const workspaceRoot = await ensureWorkspaceExists(projectId)
  console.log(`[E2E Test] Workspace created at: ${workspaceRoot}`)

  // 1. Simulate AI Agent creating a React + Vite project structure
  const simulatedAiTree = [
    {
      name: "my-vite-app",
      type: "folder",
      parentId: null,
      children: [
        {
          name: "package.json",
          type: "file",
          content: JSON.stringify({
            name: "e2e-vite-app",
            private: true,
            version: "0.0.0",
            type: "module",
            scripts: {
              dev: "echo 'dev server starting'",
              build: "echo 'build complete'"
            },
            dependencies: {
              "is-number": "^7.0.0" // Tiny, fast dependency to test real npm install in <2s
            }
          }, null, 2)
        },
        {
          name: "index.html",
          type: "file",
          content: `<!DOCTYPE html><html><head><title>E2E App</title></head><body><div id="root"></div></body></html>`
        },
        {
          name: "vite.config.js",
          type: "file",
          content: `export default { server: { host: '0.0.0.0' } }`
        },
        {
          name: "src",
          type: "folder",
          children: [
            {
              name: "App.jsx",
              type: "file",
              content: `import React from 'react'; export default function App() { return <h1>Hello NexCode</h1>; }`
            },
            {
              name: "main.jsx",
              type: "file",
              content: `import React from 'react'; import App from './App.jsx';`
            },
            {
              name: "index.css",
              type: "file",
              content: `body { margin: 0; background: #000; color: #fff; }`
            }
          ]
        }
      ]
    }
  ]

  // 2. Synchronize tree to disk
  await syncTreeToDisk(projectId, simulatedAiTree)

  // 3. Confirm package.json exists in the actual workspace root
  const pkgPath = path.join(workspaceRoot, "package.json")
  assert.ok(fsSync.existsSync(pkgPath), "CRITICAL: package.json must exist physically at the workspace root")

  const vitePath = path.join(workspaceRoot, "vite.config.js")
  assert.ok(fsSync.existsSync(vitePath), "vite.config.js must exist at workspace root")

  const appPath = path.join(workspaceRoot, "src", "App.jsx")
  assert.ok(fsSync.existsSync(appPath), "src/App.jsx must exist at workspace root /src")

  // 4. Resolve working directory
  const cwd = await resolveWorkingDir(projectId)
  assert.equal(cwd, workspaceRoot, "Working directory must resolve to workspaceRoot")

  // 5. Run real npm install in the resolved working directory!
  console.log(`[E2E Test] Running 'npm install' in ${cwd}...`)
  const { stdout, stderr } = await execAsync("npm install --no-audit --no-fund", { cwd })
  console.log(`[E2E Test] npm install succeeded!`)

  // Confirm package-lock.json and node_modules exist on disk
  const lockPath = path.join(workspaceRoot, "package-lock.json")
  assert.ok(fsSync.existsSync(lockPath), "package-lock.json must be created by npm install")

  const nodeModulesPath = path.join(workspaceRoot, "node_modules")
  assert.ok(fsSync.existsSync(nodeModulesPath), "node_modules must be created by npm install")

  const installedPkg = path.join(nodeModulesPath, "is-number")
  assert.ok(fsSync.existsSync(installedPkg), "is-number package must be installed in node_modules")

  // 6. Allocate port and verify dev server readiness
  const allocatedPort = await allocateProjectPort(projectId)
  assert.ok(allocatedPort >= 5100, "Port must be in allocated range")

  // Start a lightweight HTTP server on allocatedPort to simulate running dev server
  const testDevServer = http.createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/html" })
    res.end("<h1>NexCode Live Preview: Hello E2E</h1>")
  })

  await new Promise((resolve) => {
    testDevServer.listen(allocatedPort, "127.0.0.1", resolve)
  })

  console.log(`[E2E Test] Simulated dev server running on port ${allocatedPort}`)

  // 7. Verify preview status reports server running and correct URL
  const previewStatus = await getProjectDevServerStatus(projectId)
  assert.equal(previewStatus.running, true, "Dev server status must report running: true")
  assert.equal(previewStatus.port, allocatedPort, "Dev server status must report allocated port")
  assert.equal(previewStatus.url, `/preview/${projectId}/`, "Preview URL must match project preview route")

  // Cleanup dev server
  await new Promise((resolve) => testDevServer.close(resolve))
  releaseProjectPort(projectId)

  // Cleanup workspace
  await fs.rm(workspaceRoot, { recursive: true, force: true })
  console.log(`[E2E Test] Complete workflow verified successfully!`)
})
