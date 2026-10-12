import File from "../models/file.model.js"
import { buildTree } from "../utils/buildTree.js"
import { 
    writeFileToDisk, 
    deleteFileFromDisk, 
    ensureWorkspaceExists, 
    syncDiskToTree 
} from "../../../shared/workspace/workspaceManager.js"

/**
 * Computes the relative path of a file/folder within the project workspace,
 * unwrapping the top-level project container folder.
 */
export const computeRelativePath = async (fileDoc, FileModel = File) => {
    if (!fileDoc || !fileDoc.name) return ""
    let current = fileDoc
    const parts = [current.name.trim()]

    while (current.parentId) {
        const parent = await FileModel.findById(current.parentId)
        if (!parent || parent.isDeleted) break

        // If parent is a top-level wrapper folder (parentId === null), stop here so its name isn't prepended
        if (!parent.parentId) {
            break
        }
        parts.unshift(parent.name.trim())
        current = parent
    }

    return parts.join("/")
}

export const createRootFolder = async (req, res) => {
    try {
        const { projectId, projectName } = req.body
        const userId = req.headers["x-user-id"]

        if (!userId) {
            return res.status(401).json({ message: "User ID is required" })
        }

        if (!projectId || !projectName) {
            return res.status(400).json({ message: "projectId and projectName are required!" })
        }

        // Ensure physical workspace directory exists immediately
        try {
            await ensureWorkspaceExists(projectId)
        } catch (e) {
            console.warn(`[File Service] Could not pre-create workspace folder:`, e.message)
        }

        const existingRootFolder = await File.findOne({
            projectId,
            parentId: null,
            isDeleted: false
        })

        if (existingRootFolder) {
            return res.status(200).json(existingRootFolder)
        }

        const rootFolder = await File.create({
            owner: userId,
            name: projectName,
            projectId,
            type: "folder",
            parentId: null
        })

        return res.status(201).json(rootFolder)

    } catch (error) {
        return res.status(500).json({ message: `create root folder error: ${error.message || error}` })
    }
}

export const createFolder = async (req, res) => {
    try {
        const { projectId, name, parentId } = req.body
        const userId = req.headers["x-user-id"]

        if (!userId) {
            return res.status(401).json({ message: "User ID is required" })
        }

        if (!projectId || !name) {
            return res.status(400).json({ message: "projectId and name are required!" })
        }

        const resolvedParentId = parentId || null

        const exist = await File.findOne({
            name,
            projectId,
            parentId: resolvedParentId,
            isDeleted: false
        })

        if (exist) {
            return res.status(400).json({ message: "folder already exists" })
        }

        const folder = await File.create({
            owner: userId,
            name,
            projectId,
            type: "folder",
            parentId: resolvedParentId
        })

        // Real-time disk sync: create directory on physical disk
        try {
            const relPath = await computeRelativePath(folder, File)
            if (relPath) {
                // Creates folder on disk via ensureWorkspaceExists / writeFileToDisk parent creation
                const { resolveSafePath, getProjectWorkspace } = await import("../../../shared/workspace/workspaceManager.js")
                const fs = await import("fs/promises")
                const root = getProjectWorkspace(projectId)
                const targetFolder = resolveSafePath(root, relPath)
                await fs.mkdir(targetFolder, { recursive: true, mode: 0o755 })
            }
        } catch (diskErr) {
            console.warn(`[File Service] Real-time folder disk create warning:`, diskErr.message)
        }

        return res.status(201).json(folder)

    } catch (error) {
        return res.status(500).json({ message: `create folder error: ${error.message || error}` })
    }
}

export const createFile = async (req, res) => {
    try {
        const { projectId, name, parentId, content = "", language = "plaintext" } = req.body
        const userId = req.headers["x-user-id"]

        if (!userId) {
            return res.status(401).json({ message: "User ID is required" })
        }

        if (!projectId || !name) {
            return res.status(400).json({ message: "projectId and name are required!" })
        }

        const resolvedParentId = parentId || null

        const exist = await File.findOne({
            name,
            projectId,
            parentId: resolvedParentId,
            isDeleted: false
        })

        if (exist) {
            return res.status(400).json({ message: "file already exists" })
        }

        const extension = name.includes(".") ? name.split(".").pop() : ""

        const file = await File.create({
            owner: userId,
            name,
            projectId,
            type: "file",
            language,
            content,
            extension,
            size: content.length,
            parentId: resolvedParentId
        })

        // Real-time disk sync: physically write to disk immediately before any terminal command runs
        try {
            const relPath = await computeRelativePath(file, File)
            await writeFileToDisk(projectId, relPath, content)
            console.log(`[File Service] Real-time file written to disk: ${relPath} (Project ${projectId})`)
        } catch (diskErr) {
            console.warn(`[File Service] Real-time file disk write warning for ${name}:`, diskErr.message)
        }

        return res.status(201).json(file)

    } catch (error) {
        return res.status(500).json({ message: `create file error: ${error.message || error}` })
    }
}

export const updateFile = async (req, res) => {
    try {
        const { name, content } = req.body
        const userId = req.headers["x-user-id"]

        const file = await File.findOne({
            _id: req.params.id,
            owner: userId,
            isDeleted: false
        })

        if (!file) {
            return res.status(400).json({ message: "file not found" })
        }

        if (name) {
            file.name = name
            file.extension = name.includes(".") ? name.split(".").pop() : ""
        }

        if (content !== undefined) {
            file.content = content
            file.size = content.length
        }

        await file.save()

        // Real-time disk sync: physically update file on disk immediately (Monaco editor save)
        try {
            const relPath = await computeRelativePath(file, File)
            await writeFileToDisk(file.projectId, relPath, file.content)
            console.log(`[File Service] Real-time Monaco edit written to disk: ${relPath} (Project ${file.projectId})`)
        } catch (diskErr) {
            console.warn(`[File Service] Real-time file disk update warning for ${file.name}:`, diskErr.message)
        }

        return res.status(200).json(file)

    } catch (error) {
        return res.status(500).json({ message: `update file error ${error.message || error}` })
    }
}

export const deleteFile = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]

        const file = await File.findOne({
            _id: req.params.id,
            owner: userId,
            isDeleted: false
        })

        if (!file) {
            return res.status(404).json({ message: "file not found" })
        }

        file.isDeleted = true
        await file.save()

        // Real-time disk sync: remove from physical disk
        try {
            const relPath = await computeRelativePath(file, File)
            await deleteFileFromDisk(file.projectId, relPath)
            console.log(`[File Service] Real-time deleted from disk: ${relPath} (Project ${file.projectId})`)
        } catch (diskErr) {
            console.warn(`[File Service] Real-time file disk delete warning:`, diskErr.message)
        }

        return res.status(200).json(file)

    } catch (error) {
        return res.status(500).json({ message: `delete file error ${error.message || error}` })
    }
}

export const getFile = async (req, res) => {
    try {
        const userId = req.headers["x-user-id"]

        const file = await File.findOne({
            _id: req.params.id,
            owner: userId,
            isDeleted: false
        })

        if (!file) {
            return res.status(400).json({ message: "file not found" })
        }

        return res.status(200).json(file)

    } catch (error) {
        return res.status(500).json({ message: `get file error ${error.message || error}` })
    }
}

export const getTree = async (req, res) => {
    try {
        const { projectId } = req.params
        const userId = req.headers["x-user-id"]

        if (!projectId) {
            return res.status(400).json({
                success: false,
                message: "Project ID is required"
            })
        }

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User ID is required"
            })
        }

        // Reverse sync: inspect physical workspace for new files created via terminal (e.g. package-lock.json)
        try {
            await syncDiskToTree(projectId, userId, File)
        } catch (syncErr) {
            console.warn(`[File Service] Reverse sync warning for ${projectId}:`, syncErr.message)
        }

        const files = await File.find({
            projectId: projectId,
            owner: userId,
            isDeleted: false
        })

        const tree = buildTree(files)

        return res.status(200).json({
            success: true,
            tree: tree
        })

    } catch (error) {
        console.error("GET TREE ERROR:", error)
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}
