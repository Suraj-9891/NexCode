import axios from "axios"
export const addCredits=async ({userId,credits}) => {
    try {  
        const authUrl = process.env.AUTH_SERVICE || "http://127.0.0.1:8001"
        const {data}=await axios.post(`${authUrl}/user/add-credits`,{userId,credits})
        return data
    } catch (error) {
        console.log(error)
        return null
    }
}