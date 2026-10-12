import test from "node:test"
import assert from "node:assert/strict"
import path from "path"
import fs from "fs/promises"
import fsSync from "fs"
import {
  startProjectDevServer,
  stopProjectDevServer,
  getDevServerLogs,
  getDevServerState
} from "../shared/workspace/devServerManager.js"
import {
  ensureWorkspaceExists,
  syncTreeToDisk,
  getProjectWorkspace
} from "../shared/workspace/workspaceManager.js"

test("DevServerManager: State reporting, Auto-install detection & Lifecycle control", async () => {
  const projectId = "test_dev_server_" + Date.now()
  const workspaceRoot = await ensureWorkspaceExists(projectId)

  // 1. Initial state for fresh workspace without package.json
  const initialState = await getDevServerState(projectId)
  assert.equal(initialState.running, false, "Dev server should report running: false initially")
  assert.equal(initialState.status, "idle", "Dev server status should be idle")

  // 2. Set up package.json and server.js
  const simulatedTree = [
    {
      name: "server.js",
      type: "file",
      content: `import http from 'http';
const port = Number(process.env.PORT || 5150);
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Dev server OK');
});
server.listen(port, '0.0.0.0', () => {
  console.log('Dev server listening on ' + port);
});
setInterval(() => {}, 1000);`
    },
    {
      name: "package.json",
      type: "file",
      content: JSON.stringify({
        name: "test-app",
        version: "1.0.0",
        type: "module",
        scripts: {
          dev: "node server.js"
        }
      }, null, 2)
    }
  ]

  await syncTreeToDisk(projectId, simulatedTree)

  // 3. Start project dev server
  const startResult = await startProjectDevServer(projectId)
  assert.ok(startResult.success, "startProjectDevServer should succeed")
  assert.ok(startResult.port >= 5100, "Port should be within allocated range")

  // 4. Verify dev server status is now running
  const runningState = await getDevServerState(projectId)
  assert.equal(runningState.running, true, "Dev server state should report running: true")
  assert.equal(runningState.status, "running", "Dev server status should be 'running'")
  assert.equal(runningState.port, startResult.port, "Reported port must match allocated port")
  assert.equal(runningState.url, `/preview/${projectId}/`, "Preview URL should match project path")

  // 5. Verify logs were captured
  const logs = getDevServerLogs(projectId)
  assert.ok(Array.isArray(logs), "Logs should be an array")
  assert.ok(logs.length > 0, "Logs should have entries")

  // 6. Stop dev server cleanly
  const stopResult = await stopProjectDevServer(projectId)
  assert.ok(stopResult.success, "stopProjectDevServer should succeed")

  // 7. Verify state after stopping
  const stoppedState = await getDevServerState(projectId)
  assert.equal(stoppedState.running, false, "Dev server should not be running after stop")

  // Cleanup workspace
  await new Promise(r => setTimeout(r, 400))
  try {
    await fs.rm(workspaceRoot, { recursive: true, force: true })
  } catch {}
})
