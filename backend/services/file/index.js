import express from "express"
import dotenv from "dotenv"
import { connectDb } from "./config/db.js"
import router from "./routes/file.route.js"
dotenv.config()
const port = process.env.PORT || 8008

const app=express()
app.use(express.json())
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "file" })
})
app.use("/", router)
app.get("/", (req, res) => {
  res.json({ message: "hello from file service" })
})

app.listen(port, "0.0.0.0", () => {
    connectDb()
    console.log(`file service started at ${port}`)
})