import mongoose from "mongoose"

export const connectDb = async () => {
    const uri = process.env.MONGODB_URI
    if (!uri) {
        console.warn("[Terminal DB] MONGODB_URI not provided; terminal service running without direct MongoDB connection.")
        return
    }

    try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 })
        console.log("[Terminal DB] Connected successfully to MongoDB.")
    } catch (error) {
        console.error("[Terminal DB Error]:", error?.message || error)
    }
}