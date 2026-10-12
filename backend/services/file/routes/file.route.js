import express from "express"

import {
    createFile,
    createFolder,
    createRootFolder,
    deleteFile,
    getFile,
    getTree,
    updateFile
} from "../controllers/file.controller.js"
import File from "../models/file.model.js"
import { syncDiskToTree } from "../../../shared/workspace/workspaceManager.js"

const router = express.Router()

// ===============================
// FILE TREE
// ===============================
router.get("/tree/:projectId", getTree)

// ===============================
// SYNC DISK TO DB
// ===============================
router.post("/sync/:projectId", async (req, res) => {
    try {
        const { projectId } = req.params
        const userId = req.headers["x-user-id"]
        if (!userId) {
            return res.status(401).json({ message: "User ID is required" })
        }
        await syncDiskToTree(projectId, userId, File)
        return res.status(200).json({ success: true, message: "Workspace synchronized" })
    } catch (err) {
        return res.status(500).json({ success: false, message: err.message })
    }
})

// ===============================
// CREATE
// ===============================
router.post("/create-root-folder", createRootFolder)
router.post("/create-folder", createFolder)
router.post("/create-file", createFile)

// ===============================
// UPDATE
// ===============================
router.post("/update/:id", updateFile)

// ===============================
// GET / DELETE
// ===============================
router.get("/:id", getFile)
router.delete("/:id", deleteFile)

export default router