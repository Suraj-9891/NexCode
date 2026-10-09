import { api } from "../utils/axios"

export const logout = async () => {
    try {
        const { data } = await api.get("/api/auth/logout")
        localStorage.removeItem("token")
        return data
    } catch (error) {
        localStorage.removeItem("token")
        console.error("Logout request failed:", error)
        return null
    }
}