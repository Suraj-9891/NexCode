import Redis from "ioredis"

// Fallback in-memory store in case Redis is not deployed or temporarily unreachable
const memoryStore = new Map()

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379"

let isConnected = false
let redis = null

try {
    redis = new Redis(redisUrl, {
        maxRetriesPerRequest: 1,
        connectTimeout: 2000,
        enableOfflineQueue: false,
        retryStrategy(times) {
            if (times > 3) {
                // Stop hammering if no Redis server exists
                return null
            }
            return Math.min(times * 200, 2000)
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
        isConnected = true
        console.log("[Redis] Connected successfully to:", redisUrl.replace(/\/\/[^:]+:[^@]+@/, "//***:***@"))
    })

    redis.on("ready", () => {
        isConnected = true
    })

    redis.on("error", (err) => {
        isConnected = false
        // Warn only once or softly so logs don't spam
        console.warn("[Redis Warning] Offline or error (using memory cache fallback):", err.message || err)
    })

    redis.on("close", () => {
        isConnected = false
    })
} catch (err) {
    console.warn("[Redis Initialization Error]:", err.message)
}

const resilientRedis = {
    async get(key) {
        if (redis && isConnected) {
            try {
                return await redis.get(key)
            } catch (err) {
                // fall through to memoryStore
            }
        }
        const item = memoryStore.get(key)
        if (!item) return null
        if (item.expiry && Date.now() > item.expiry) {
            memoryStore.delete(key)
            return null
        }
        return item.value
    },

    async set(key, value, ...args) {
        // Extract TTL if "EX", seconds is passed
        let ttlMs = null
        if (Array.isArray(args)) {
            const exIndex = args.findIndex(a => typeof a === "string" && a.toUpperCase() === "EX")
            if (exIndex !== -1 && args[exIndex + 1]) {
                ttlMs = Number(args[exIndex + 1]) * 1000
            }
        }

        memoryStore.set(key, {
            value: String(value),
            expiry: ttlMs ? Date.now() + ttlMs : null
        })

        if (redis && isConnected) {
            try {
                return await redis.set(key, value, ...args)
            } catch (err) {
                // Silently fallback to memoryStore
            }
        }
        return "OK"
    },

    async del(key) {
        memoryStore.delete(key)
        if (redis && isConnected) {
            try {
                return await redis.del(key)
            } catch (err) {
                // Silently fallback to memoryStore
            }
        }
        return 1
    }
}

export default resilientRedis

