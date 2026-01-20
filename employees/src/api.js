import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:8007/api",
    withCredentials: true, // 👈 REQUIRED for coo