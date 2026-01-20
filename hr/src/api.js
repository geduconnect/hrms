import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8007/api",
    withCredentials: true, // 🔑 REQUIRED for cookies
});

export default api;