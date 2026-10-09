import { api } from "../utils/axios"

export const createRootFolder = async ({ projectId, projectName }) => {
    try {
        const { data } = await api.post(
            "/api/file/create-root-folder",
            { projectId, projectName }
        )
        return data
    } catch (error) {
        console.error("CREATE ROOT FOLDER ERROR:", error?.response?.data || error.message)
        return null
    }
}

export const createFolder = async ({ projectId, name, parentId }) => {
    try {
        const { data } = await api.post(
            "/api/file/create-folder",
            { projectId, name, parentId }
        )
        return data
    } catch (error) {
        console.error("CREATE FOLDER ERROR:", error?.response?.data || error.message)
        return null
    }
}

export const createFile = async ({
    projectId,
    name,
    parentId,
    content = "",
    language = "plaintext"
}) => {
    try {
        const { data } = await api.post(
            `/api/file/create-file`,
            {
                projectId,
                name,
                parentId,
                content,
                language
            }
        )
        return data
    } catch (error) {
        console.error("CREATE FILE ERROR:", error?.response?.data || error.message)
        return null
    }
}

export const updateFile = async ({ name, content = "", id }) => {
    try {
        const { data } = await api.post(
            `/api/file/update/${id}`,
            { name, content }
        )
        return data
    } catch (error) {
        console.error("UPDATE FILE ERROR:", error?.response?.data || error.message)
        return null
    }
}

export const deleteFile = async (id) => {
    try {
        const { data } = await api.delete(`/api/file/${id}`)
        return data
    } catch (error) {
        console.error("DELETE FILE ERROR:", error?.response?.data || error.message)
        return null
    }
}

export const getFile = async (id) => {
    try {
        const { data } = await api.get(`/api/file/${id}`)
        return data
    } catch (error) {
        console.error("GET FILE ERROR:", error?.response?.data || error.message)
        return null
    }
}

export const getTree = async (projectId) => {
    try {
        const { data } = await api.get(`/api/file/tree/${projectId}`)

        console.log("FILE TREE RESPONSE:", data)

        // If backend directly returns an array
        if (Array.isArray(data)) {
            return data
        }

        // If backend returns { tree: [...] }
        if (Array.isArray(data?.tree)) {
            return data.tree
        }

        // If backend returns { files: [...] }
        if (Array.isArray(data?.files)) {
            return data.files
        }

        // Prevent Explorer from receiving null/undefined
        return []
    } catch (error) {
        console.error(
            "GET FILE TREE ERROR:",
            error?.response?.data || error.message
        )

        // IMPORTANT: Never return null for tree
        return []
    }
}