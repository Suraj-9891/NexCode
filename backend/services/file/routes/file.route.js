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

const router = express.Router()

// ===============================
// FILE TREE
// ===============================
router.get("/tree/:projectId", getTree)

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