import redis from "../../shared/redis/redis.js"

export const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers["authorization"]
        const bearerToken = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null
        const sessionId = req.cookies?.session || bearerToken || req.headers["x-session-id"]

        if (!sessionId) {
            return res.status(401).json({ message: "unauthorized" })
        }

        const result = await redis.get(`session-${sessionId}`)
        if (!result) {
            return res.status(401).json({ message: "session not found" })
        }
        const data = JSON.parse(result)
        req.user = data
        next()
    } catch (error) {
        return res.status(500).json({ message: `protect middleware error ${error?.message || error}` })
    }
}