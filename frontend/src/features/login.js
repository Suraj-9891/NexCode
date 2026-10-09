import { api } from "../utils/axios"

export const login = async (token) => {
    try {
        const { data } = await api.post("/api/auth/login", { token })
        if (data?.token) {
            localStorage.setItem("token", data.token)
        }
        return data
    } catch (error) {
        console.error("Login request failed:", error?.response?.data || error.message || error)
        return null
    }
}