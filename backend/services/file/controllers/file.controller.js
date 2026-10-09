import File from "../models/file.model.js"
import { buildTree } from "../utils/buildTree.js"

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

        return res.status(201).json(file)

    } catch (error) {
        return res.status(500).json({ message: `create file error: ${error.message || error}` })
    }
}


export const updateFile=async (req,res)=>{
    try {
        const {name,content}=req.body
        const userId=req.headers["x-user-id"]
        
        
       
        const file=await File.findOne({
            _id:req.params.id,
             owner:userId,
            isDeleted:false
        })

        if(!file){
            return res.status(400).json({message:"file not found"})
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


        return res.status(200).json(file)

    } catch (error) {
         return res.status(500).json({message:`update file error ${error}`})
    }
}

export const deleteFile=async (req,res)=>{
    try {

        const userId=req.headers["x-user-id"]
        
        const file=await File.findByIdAndUpdate(req.params.id,{
            isDeleted:true
        })

       
        return res.status(200).json(file)

    } catch (error) {
         return res.status(500).json({message:`delete file error ${error}`})
    }
}

export const getFile=async (req,res) => {
    try {
        const userId=req.headers["x-user-id"]      
       
        const file=await File.findOne({
            _id:req.params.id,
             owner:userId,
            isDeleted:false
        })

        if(!file){
            return res.status(400).json({message:"file not found"})
        }

        return res.status(200).json(file)

    } catch (error) {
         return res.status(500).json({message:`get file error ${error}`})
    }
}


export const getTree = async (req, res) => {
    try {
        console.log("🔥 GET TREE HIT")

        const { projectId } = req.params
        const userId = req.headers["x-user-id"]

        console.log("PROJECT ID:", projectId)
        console.log("USER ID:", userId)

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

        console.log("🔥 BEFORE FILE FIND")

        const files = await File.find({
            projectId: projectId,
            owner: userId,
            isDeleted: false
        })

        console.log("🔥 AFTER FILE FIND")
        console.log("FILES:", files.length)

        const tree = buildTree(files)

        console.log("🔥 TREE CREATED")

        return res.status(200).json({
            success: true,
            tree: tree
        })

    } catch (error) {
        console.error("🔥 GET TREE ERROR:", error)

        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}
















