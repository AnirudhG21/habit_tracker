import axios from 'axios'

const API_BASE = (import.meta as any).env?.VITE_API_BASE || '/api'

export const http = axios.create({
  baseURL: API_BASE,
})

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('dailyhq.token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

