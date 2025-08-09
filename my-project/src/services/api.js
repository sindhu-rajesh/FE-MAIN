import axios from "axios"

const API_BASE_URL = "http://localhost:5000/api"

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000, // 10 second timeout
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors
    if (!error.response) {
      console.error("Network error:", error.message)
      return Promise.reject(new Error("Network error. Please check your connection."))
    }

    // Handle specific HTTP status codes
    const { status, data } = error.response
    
    switch (status) {
      case 401:
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        window.location.href = "/login"
        break
      case 403:
        console.error("Access forbidden")
        break
      case 404:
        console.error("Resource not found")
        break
      case 500:
        console.error("Server error")
        break
      default:
        console.error(`HTTP ${status}:`, data?.message || error.message)
    }
    
    return Promise.reject(error)
  },
)

export default api