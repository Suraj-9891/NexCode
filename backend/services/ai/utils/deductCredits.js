import axios from "axios"
export const deductCredits=async ({userId,amount}) => {
    try {  
        const authUrl = process.env.AUTH_SERVICE || "http://127.0.0.1:8001"
        const {data}=await axios.post(`${authUrl}/user/deduct-credits`,{userId,amount})
        return data
    } catch (error) {
        console.log(error)
        return null
    }
}