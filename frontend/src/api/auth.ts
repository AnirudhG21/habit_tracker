import { http } from './http'
import type { UserMe } from './types'

export async function register(email: string, password: string) {
  const res = await http.post<{ access_token: string }>('/auth/register', {
    email,
    password,
  })
  localStorage.setItem('dailyhq.token', res.data.access_token)
  return res.data
}

export async function login(email: string, password: string) {
  const res = await http.post<{ access_token: string }>('/auth/login', {
    email,
    password,
  })
  localStorage.setItem('dailyhq.token', res.data.access_token)
  return res.data
}

export async function logout() {
  localStorage.removeItem('dailyhq.token')
}

export async function me() {
  const res = await http.get<UserMe>('/me')
  return res.data
}

