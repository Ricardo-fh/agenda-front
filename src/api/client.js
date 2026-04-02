import axios from "axios"

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1/"

const client = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
})

// Request interceptor — attach JWT
client.interceptors.request.use((config) => {
  const token = localStorage.getItem("agendaia_access")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor — refresh on 401
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error)
    else prom.resolve(token)
  })
  failedQueue = []
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return client(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = localStorage.getItem("agendaia_refresh")
      if (!refreshToken) {
        isRefreshing = false
        logout()
        return Promise.reject(error)
      }

      try {
        const response = await axios.post(`${BASE_URL}auth/refresh/`, {
          refresh: refreshToken,
        })
        const { access } = response.data
        localStorage.setItem("agendaia_access", access)
        client.defaults.headers.common.Authorization = `Bearer ${access}`
        processQueue(null, access)
        originalRequest.headers.Authorization = `Bearer ${access}`
        return client(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        logout()
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

function logout() {
  localStorage.removeItem("agendaia_access")
  localStorage.removeItem("agendaia_refresh")
  window.location.href = "/login"
}

export default client
