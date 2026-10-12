import test from "node:test"
import assert from "node:assert/strict"
import path from "path"
import fs from "fs/promises"
import fsSync from "fs"
import os from "os"

import {
  getWorkspaceBaseDir,
  getProjectWorkspace,
  ensureWorkspaceExists,
  resolveSafePath,
  flattenTree,
  syncTreeToDisk,
  writeFileToDisk,
  deleteFileFromDisk,
  healWorkspaceLayout,
  resolveWorkingDir,
  syncDiskToTree
} from "../shared/workspace/workspaceManager.js"

import {
  allocateProjectPort,
  getProjectPort,
  isServerReady,
  isPortFree,
  releaseProjectPort,
  getProjectDevServerStatus
} from "../shared/workspace/portManager.js"

// Test suite for NexCode Workspace Management & Synchronization
test("1. Workspace Creation, Path Sanitization & Project Isolation", async (t) => {
  const baseDir = getWorkspaceBaseDir()
  assert.ok(baseDir, "Base workspace directory should be defined")

  // Valid project ID
  const testProjectId = "proj_test_12345"
  const workspacePath = getProjectWorkspace(testProjectId)
  assert.ok(workspacePath.endsWith(testProjectId), "Workspace path should end with project ID")
  assert.ok(workspacePath.startsWith(baseDir), "Workspace path must reside within base dir")

  // Path traversal prevention
  assert.throws(() => {
    getProjectWorkspace("../etc/passwd")
  }, /Invalid project ID format/, "Path traversal attempt with .. must be rejected")

  assert.throws(() => {
    getProjectWorkspace("proj/sub/dir")
  }, /Invalid project ID format/, "Project ID with slashes must be rejected")

  assert.throws(() => {
    getProjectWorkspace("")
  }, /Invalid project ID/, "Empty project ID must be rejected")

  // Ensure workspace creation
  const createdDir = await ensureWorkspaceExists(testProjectId)
  assert.ok(fsSync.existsSync(createdDir), "Workspace directory should physically exist on disk")

  // Safe path resolution within workspace
  const safeFile = resolveSafePath(createdDir, "src/App.jsx")
  assert.ok(safeFile.startsWith(createdDir), "Resolved file path must be within workspace root")

  assert.throws(() => {
    resolveSafePath(createdDir, "../../secret.txt")
  }, /Security Violation/, "Path traversal with relative components must throw security violation")

  // Cleanup
  await fs.rm(createdDir, { recursive: true, force: true })
})

test("2. Canonical Tree Normalization & Flattening (Eliminating Wrapper Redundancy)", async () => {
  // Scenario A: Single wrapper folder representing the project (e.g. from createRootFolder)
  const treeSingleWrapper = [
    {
      name: "my-react-app",
      type: "folder",
      parentId: null,
      children: [
        { name: "package.json", type: "file", content: '{"name": "my-react-app"}' },
        { name: "index.html", type: "file", content: "<!DOCTYPE html><html></html>" },
        { name: "vite.config.js", type: "file", content: "export default {}" },
        {
          name: "src",
          type: "folder",
          children: [
            { name: "App.jsx", type: "file", content: "export default function App() {}" },
            { name: "main.jsx", type: "file", content: 'console.log("hello")' }
          ]
        }
      ]
    }
  ]

  const { fileMap: mapA } = flattenTree(treeSingleWrapper)
  assert.ok(mapA.has("package.json"), "package.json must be unwrapped to the workspace root")
  assert.ok(mapA.has("index.html"), "index.html must be at workspace root")
  assert.ok(mapA.has("vite.config.js"), "vite.config.js must be at workspace root")
  assert.ok(mapA.has(path.join("src", "App.jsx")), "src/App.jsx must be inside src/")
  assert.equal(mapA.has(path.join("my-react-app", "package.json")), false, "package.json must NOT be nested in my-react-app")

  // Scenario B: Multi-node tree with wrapper folder AND root files (e.g. README.md or .gitignore with parentId: null)
  const treeMultiNode = [
    {
      name: "my-react-app",
      type: "folder",
      parentId: null,
      children: [
        { name: "package.json", type: "file", content: '{"name": "my-react-app"}' },
        {
          name: "src",
          type: "folder",
          children: [
            { name: "App.jsx", type: "file", content: "export default function App() {}" }
          ]
        }
      ]
    },
    { name: "README.md", type: "file", parentId: null, content: "# Readme" }
  ]

  const { fileMap: mapB } = flattenTree(treeMultiNode)
  assert.ok(mapB.has("package.json"), "package.json must be at workspace root even with multiple root items")
  assert.ok(mapB.has("README.md"), "README.md must be at workspace root")
  assert.ok(mapB.has(path.join("src", "App.jsx")), "src/App.jsx must be inside src/")
})

test("3. Physical Filesystem Synchronization (MongoDB -> Disk)", async () => {
  const testProjectId = "proj_sync_test_" + Date.now()
  const workspaceRoot = await ensureWorkspaceExists(testProjectId)

  const tree = [
    {
      name: "demo-project",
      type: "folder",
      children: [
        { name: "package.json", type: "file", content: '{"name": "demo-project", "scripts": {"dev": "vite"}}' },
        { name: "index.html", type: "file", content: "<html><body>Root</body></html>" },
        {
          name: "src",
          type: "folder",
          children: [
            { name: "App.jsx", type: "file", content: "function App() { return <h1>Hi</h1>; }" }
          ]
        }
      ]
    }
  ]

  const { root, fileCount } = await syncTreeToDisk(testProjectId, tree)
  assert.equal(root, workspaceRoot)
  assert.equal(fileCount, 3)

  // Verify physical files on disk
  const pkgPath = path.join(workspaceRoot, "package.json")
  assert.ok(fsSync.existsSync(pkgPath), "package.json must physically exist at workspace root")
  const pkgContent = await fs.readFile(pkgPath, "utf8")
  assert.ok(pkgContent.includes("demo-project"))

  const appPath = path.join(workspaceRoot, "src", "App.jsx")
  assert.ok(fsSync.existsSync(appPath), "src/App.jsx must physically exist on disk")

  // Real-time write (Monaco Editor save simulation)
  await writeFileToDisk(testProjectId, "src/App.jsx", "function App() { return <h1>Updated</h1>; }")
  const updatedContent = await fs.readFile(appPath, "utf8")
  assert.ok(updatedContent.includes("Updated"), "Monaco update must be written to disk immediately")

  // Real-time delete
  await deleteFileFromDisk(testProjectId, "src/App.jsx")
  assert.equal(fsSync.existsSync(appPath), false, "File must be deleted from disk immediately")

  // Cleanup
  await fs.rm(workspaceRoot, { recursive: true, force: true })
})

test("4. Workspace Healing (Resolving Legacy Nested Workspaces & Orphaned package-lock.json)", async () => {
  const testProjectId = "proj_heal_test_" + Date.now()
  const workspaceRoot = await ensureWorkspaceExists(testProjectId)

  // Simulate buggy legacy state:
  // Root contains package-lock.json only
  await fs.writeFile(path.join(workspaceRoot, "package-lock.json"), '{"lockfileVersion": 3}', "utf8")

  // Subfolder contains package.json, vite.config.js, src/
  const subDir = path.join(workspaceRoot, "my-app")
  await fs.mkdir(path.join(subDir, "src"), { recursive: true })
  await fs.writeFile(path.join(subDir, "package.json"), '{"name": "my-app"}', "utf8")
  await fs.writeFile(path.join(subDir, "vite.config.js"), "export default {}", "utf8")
  await fs.writeFile(path.join(subDir, "src", "main.jsx"), 'console.log("vite")', "utf8")

  // Confirm broken state before healing
  assert.equal(fsSync.existsSync(path.join(workspaceRoot, "package.json")), false)
  assert.ok(fsSync.existsSync(path.join(subDir, "package.json")))

  // Run heal
  const healedRoot = await healWorkspaceLayout(testProjectId)
  assert.equal(healedRoot, workspaceRoot)

  // Verify healed state: package.json hoisted, package-lock.json intact at root
  assert.ok(fsSync.existsSync(path.join(workspaceRoot, "package.json")), "package.json must be hoisted to workspace root")
  assert.ok(fsSync.existsSync(path.join(workspaceRoot, "package-lock.json")), "package-lock.json must remain at root")
  assert.ok(fsSync.existsSync(path.join(workspaceRoot, "vite.config.js")), "vite.config.js must be hoisted to root")
  assert.ok(fsSync.existsSync(path.join(workspaceRoot, "src", "main.jsx")), "src/main.jsx must be hoisted to root/src")

  // Verify resolveWorkingDir points to workspace root
  const cwd = await resolveWorkingDir(testProjectId)
  assert.equal(cwd, workspaceRoot, "Working directory must resolve to workspace root")

  // Cleanup
  await fs.rm(workspaceRoot, { recursive: true, force: true })
})

test("5. Reverse Synchronization (Disk -> Database for Terminal Generated Files)", async () => {
  const testProjectId = "proj_reverse_test_" + Date.now()
  const workspaceRoot = await ensureWorkspaceExists(testProjectId)

  // Simulate npm install creating package-lock.json on disk
  const lockContent = '{"name": "npm-app", "lockfileVersion": 3}'
  await fs.writeFile(path.join(workspaceRoot, "package-lock.json"), lockContent, "utf8")

  // Mock File model
  const dbRecords = []
  const MockFileModel = {
    findOne: async (query) => {
      return dbRecords.find(r => r.name === query.name && r.projectId === query.projectId && !r.isDeleted) || null
    },
    create: async (data) => {
      dbRecords.push({ ...data, _id: "mock_id_" + Date.now() })
      return data
    }
  }

  await syncDiskToTree(testProjectId, "user_123", MockFileModel)

  const foundInDb = dbRecords.find(r => r.name === "package-lock.json")
  assert.ok(foundInDb, "package-lock.json created on disk must be registered into DB")
  assert.equal(foundInDb.content, lockContent)

  // Cleanup
  await fs.rm(workspaceRoot, { recursive: true, force: true })
})

test("6. Dynamic Port Allocation & Dev Server Status", async () => {
  const testProjectId = "proj_port_test_" + Date.now()

  const port = await allocateProjectPort(testProjectId)
  assert.ok(port >= 5100 && port <= 5900, "Allocated port must be within range 5100-5900")

  const fetchedPort = getProjectPort(testProjectId)
  assert.equal(fetchedPort, port, "Allocated port must be consistently retrievable")

  // Status check when dev server is offline
  const status = await getProjectDevServerStatus(testProjectId)
  assert.equal(status.running, false, "Dev server should report offline when no process is listening")

  // Cleanup
  releaseProjectPort(testProjectId)
  assert.equal(getProjectPort(testProjectId), null, "Port should be released cleanly")
})
