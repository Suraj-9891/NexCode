import "dotenv/config"
import dotenv from "dotenv"
dotenv.config({ override: true })

import express from "express"
import { connectDb } from "./config/db.js"
import router from "./routes/ai.routes.js"
const port = process.env.PORT || 8007

const app=express()
app.use(express.json())
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "ai" })
})
app.use("/",router)
app.get("/",(req,res)=>{
  res.json({"message":"hello from ai service"})
})

app.listen(port, "0.0.0.0", ()=>{
    connectDb()
    console.log(`ai service started at ${port}`)
})