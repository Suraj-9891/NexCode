import Redis from "ioredis"

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379"

const redis = new Redis(redisUrl, {
    maxRetriesPerRequest: null,
    retryStrategy(times) {
        const delay = Math.min(times * 100, 3000)
        return delay
    },
    reconnectOnError(err) {
        const targetError = "READONLY"
        if (err.message.includes(targetError)) {
            return true
        }
        return false
    }
})

redis.on("connect", () => {
    console.log("[Redis] Connected successfully")
})

redis.on("error", (err) => {
    console.warn("[Redis Warning]:", err.message || err)
})

export default redis
