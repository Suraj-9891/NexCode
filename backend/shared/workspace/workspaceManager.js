import os from "os"
import path from "path"
import fs from "fs/promises"
import fsSync from "fs"

/**
 * Returns the configured base directory for all project workspaces.
 * Defaults to os.tmpdir()/vertex-ai, or WORKSPACE_BASE_DIR if provided (e.g. for Render persistent disks).
 */
export const getWorkspaceBaseDir = () => {
  const base = process.env.WORKSPACE_BASE_DIR || path.join(os.tmpdir(), "vertex-ai")
  return path.resolve(base)
}

/**
 * Validates and sanitizes a projectId, returning its isolated absolute workspace path.
 * Throws if the projectId contains path traversal or invalid characters.
 */
export const getProjectWorkspace = (projectId) => {
  if (!projectId || typeof projectId !== "string") {
    throw new Error("Invalid project ID: Project ID must be a non-empty string.")
  }

  // Sanitize: allow only alphanumeric, underscores, hyphens
  const cleanId = String(projectId).trim()
  if (!/^[a-zA-Z0-9_\-]+$/.test(cleanId)) {
    throw new Error(`Invalid project ID format: "${projectId}". Project ID can only contain alphanumeric characters, hyphens, and underscores.`)
  }

  const baseDir = getWorkspaceBaseDir()
  const targetDir = path.resolve(baseDir, cleanId)

  // Ensure targetDir is strictly within baseDir
  const relative = path.relative(baseDir, targetDir)
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Security Violation: Project workspace path traversal detected for project ID "${projectId}".`)
  }

  return targetDir
}

/**
 * Ensures the project workspace directory physically exists on disk.
 */
export const ensureWorkspaceExists = async (projectId) => {
  const workspaceDir = getProjectWorkspace(projectId)
  await fs.mkdir(workspaceDir, { recursive: true, mode: 0o755 })
  return workspaceDir
}

/**
 * Safely resolves a relative path within a workspace root, preventing directory traversal.
 * Handles slashes and normalizes paths.
 */
export const resolveSafePath = (workspaceRoot, relativePath) => {
  if (!relativePath || typeof relativePath !== "string") {
    throw new Error("Relative path must be a non-empty string.")
  }

  // Normalize path and resolve within workspaceRoot
  const normalized = path.normalize(relativePath)
  const resolved = path.resolve(workspaceRoot, normalized)

  // Security check: Must remain within workspaceRoot
  const relative = path.relative(workspaceRoot, resolved)
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Security Violation: Path traversal blocked for path "${relativePath}".`)
  }

  return resolved
}

/**
 * Heals legacy or incorrectly nested workspace layouts.
 * If package.json is missing in workspace root but exists in an immediate subfolder
 * (e.g. <root>/<projectName>/package.json while <root> has package-lock.json),
 * hoists all files and folders up to workspace root and deletes the redundant wrapper folder.
 */
export const healWorkspaceLayout = async (projectId) => {
  const root = getProjectWorkspace(projectId)
  if (!fsSync.existsSync(root)) return root

  const rootPackageJson = path.join(root, "package.json")
  if (fsSync.existsSync(rootPackageJson)) {
    return root // Already healthy
  }

  // Check immediate subdirectories for package.json
  try {
    const entries = await fs.readdir(root, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name !== "node_modules" && entry.name !== ".git") {
        const subPackageJson = path.join(root, entry.name, "package.json")
        if (fsSync.existsSync(subPackageJson)) {
          console.log(`[Workspace Healing] Detected nested package.json in ${entry.name}. Hoisting to workspace root...`)
          const subDir = path.join(root, entry.name)
          const subEntries = await fs.readdir(subDir)

          for (const subItem of subEntries) {
            const srcPath = path.join(subDir, subItem)
            const destPath = path.join(root, subItem)
            if (!fsSync.existsSync(destPath)) {
              await fs.rename(srcPath, destPath)
            } else if (subItem !== "package-lock.json") {
              // Overwrite or merge if not conflicting lockfile
              try {
                await fs.cp(srcPath, destPath, { recursive: true, force: true })
                await fs.rm(srcPath, { recursive: true, force: true })
              } catch (e) {
                console.warn(`[Workspace Healing] Could not hoist ${subItem}:`, e.message)
              }
            }
          }

          // Clean up empty subDir if empty
          try {
            const remaining = await fs.readdir(subDir)
            if (remaining.length === 0) {
              await fs.rmdir(subDir)
            }
          } catch {}
          break
        }
      }
    }
  } catch (err) {
    console.warn("[Workspace Healing Error]:", err.message)
  }

  return root
}

/**
 * Determines whether a folder node in the MongoDB tree is a wrapper project container.
 */
const isWrapperProjectFolder = (node, totalRootNodes) => {
  if (node.type !== "folder") return false

  // If this is the only folder at root level
  const children = Array.isArray(node.children) ? node.children : []
  const hasProjectFile = children.some(c => 
    c.name === "package.json" || 
    c.name === "index.html" || 
    c.name === "vite.config.js" ||
    c.name === "src"
  )

  if (hasProjectFile) return true
  if (totalRootNodes === 1) return true
  return false
}

/**
 * Flattens the MongoDB tree into normalized relative paths from the workspace root.
 * Ensures package.json and project files are always at the workspace root.
 */
export const flattenTree = (tree = []) => {
  const fileMap = new Map() // relativePath -> content
  const folderSet = new Set() // relativePath

  if (!Array.isArray(tree)) return { fileMap, folderSet }

  const totalRoots = tree.length

  const processNode = (node, currentRelPath, isUnwrappedRoot = false) => {
    if (!node || !node.name) return

    // Safe sanitized name, strip leading slashes or dots
    const cleanName = node.name.replace(/^[/\\]+/, "").trim()
    if (!cleanName || cleanName === "." || cleanName === "..") return

    let nodeRelPath = currentRelPath ? path.join(currentRelPath, cleanName) : cleanName

    if (node.type === "folder") {
      // Check if this folder should be unwrapped as the workspace root itself
      if (isUnwrappedRoot && isWrapperProjectFolder(node, totalRoots)) {
        // Unwrap: children belong directly at currentRelPath
        if (Array.isArray(node.children)) {
          for (const child of node.children) {
            processNode(child, currentRelPath, false)
          }
        }
        return
      }

      folderSet.add(nodeRelPath)
      if (Array.isArray(node.children)) {
        for (const child of node.children) {
          processNode(child, nodeRelPath, false)
        }
      }
    } else if (node.type === "file") {
      fileMap.set(nodeRelPath, node.content !== undefined ? String(node.content) : "")
    }
  }

  // Top level pass
  for (const rootNode of tree) {
    processNode(rootNode, "", true)
  }

  return { fileMap, folderSet }
}

/**
 * Synchronizes the entire MongoDB project tree to the physical workspace disk.
 * Cleans up stale files (except node_modules, .git, package-lock.json if valid).
 */
export const syncTreeToDisk = async (projectId, tree = []) => {
  const root = await ensureWorkspaceExists(projectId)
  const { fileMap, folderSet } = flattenTree(tree)

  // 1. Create all necessary folders
  for (const folderRelPath of folderSet) {
    const targetFolder = resolveSafePath(root, folderRelPath)
    await fs.mkdir(targetFolder, { recursive: true, mode: 0o755 })
  }

  // 2. Write all files
  for (const [fileRelPath, content] of fileMap.entries()) {
    const targetFile = resolveSafePath(root, fileRelPath)
    // If package-lock.json already exists on disk, preserve the real on-disk generated lockfile
    if (fileRelPath === "package-lock.json" && fsSync.existsSync(targetFile)) {
      continue
    }
    await fs.mkdir(path.dirname(targetFile), { recursive: true, mode: 0o755 })
    await fs.writeFile(targetFile, content, "utf8")
  }

  // 3. Heal any lingering nested layouts
  await healWorkspaceLayout(projectId)

  return { root, fileCount: fileMap.size }
}

/**
 * Writes an individual file to the physical workspace disk immediately.
 * Called in real-time when a file is created or updated in Monaco / AI / Explorer.
 */
export const writeFileToDisk = async (projectId, relativePath, content = "") => {
  const root = await ensureWorkspaceExists(projectId)
  const targetFile = resolveSafePath(root, relativePath)
  await fs.mkdir(path.dirname(targetFile), { recursive: true, mode: 0o755 })
  await fs.writeFile(targetFile, String(content), "utf8")
  return targetFile
}

/**
 * Deletes an individual file or directory from the physical workspace disk immediately.
 * Called in real-time when a file is deleted.
 */
export const deleteFileFromDisk = async (projectId, relativePath) => {
  const root = getProjectWorkspace(projectId)
  if (!fsSync.existsSync(root)) return

  const target = resolveSafePath(root, relativePath)
  try {
    const stat = await fs.stat(target)
    if (stat.isDirectory()) {
      await fs.rm(target, { recursive: true, force: true })
    } else {
      await fs.unlink(target)
    }
  } catch (err) {
    if (err.code !== "ENOENT") {
      console.warn(`[Workspace delete error] ${relativePath}:`, err.message)
    }
  }
}

/**
 * Resolves the canonical working directory for terminal commands in a project.
 * Verifies package.json location and heals if necessary.
 */
export const resolveWorkingDir = async (projectId) => {
  const root = await ensureWorkspaceExists(projectId)
  await healWorkspaceLayout(projectId)

  const packageJsonPath = path.join(root, "package.json")
  if (fsSync.existsSync(packageJsonPath)) {
    return root
  }

  // If package.json is still in a subfolder, find it
  try {
    const entries = await fs.readdir(root, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name !== "node_modules" && entry.name !== ".git") {
        const subPkg = path.join(root, entry.name, "package.json")
        if (fsSync.existsSync(subPkg)) {
          return path.join(root, entry.name)
        }
      }
    }
  } catch {}

  return root
}

/**
 * Scans the physical workspace for files created by terminal commands (e.g. package-lock.json)
 * and synchronizes them back into the MongoDB File collection if missing.
 */
export const syncDiskToTree = async (projectId, userId, FileModel) => {
  if (!FileModel) return
  const root = getProjectWorkspace(projectId)
  if (!fsSync.existsSync(root)) return

  try {
    // Check if package-lock.json was created on disk
    const lockPath = path.join(root, "package-lock.json")
    if (fsSync.existsSync(lockPath)) {
      const existing = await FileModel.findOne({
        projectId,
        name: "package-lock.json",
        isDeleted: false
      })

      if (!existing) {
        // Read lightweight preview (max 8KB) to prevent huge MongoDB documents and HTTP serialization latency
        const stat = await fs.stat(lockPath)
        const maxContentBytes = 8192
        let content = ""
        if (stat.size <= maxContentBytes) {
          content = await fs.readFile(lockPath, "utf8")
        } else {
          const handle = await fs.open(lockPath, "r")
          const buffer = Buffer.alloc(maxContentBytes)
          await handle.read(buffer, 0, maxContentBytes, 0)
          await handle.close()
          content = buffer.toString("utf8") + `\n// ... [package-lock.json ${stat.size} bytes on workspace disk - truncated for database performance]`
        }

        // Find project root folder in DB if any
        const rootFolder = await FileModel.findOne({
          projectId,
          parentId: null,
          type: "folder",
          isDeleted: false
        })

        await FileModel.create({
          owner: userId,
          name: "package-lock.json",
          projectId,
          type: "file",
          language: "json",
          content,
          extension: "json",
          size: stat.size,
          parentId: rootFolder ? rootFolder._id : null
        })
        console.log(`[Reverse Sync] Registered package-lock.json in DB for project ${projectId} (${stat.size} bytes on disk)`)
      }
    }
  } catch (err) {
    console.warn("[Reverse Sync Error]:", err.message)
  }
}
