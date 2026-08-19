import api from './api'
import type { AuthResponse, User } from '../types'

export const authService = {
  async register(data: {
    name: string
    email: string
    password: string
    department?: string
    studentId?: string
  }): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/register', data)
    return res.data
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/login', { email, password })
    return res.data
  },

  async getMe(): Promise<User> {
    const res = await api.get<User>('/auth/me')
    return res.data
  },

  saveSession(auth: AuthResponse): void {
    localStorage.setItem('findit_token', auth.token)
    localStorage.setItem('findit_user', JSON.stringify({
      id: auth.userId,
      name: auth.name,
      email: auth.email,
      role: auth.role,
      profileImage: auth.profileImage,
    }))
  },

  clearSession(): void {
    localStorage.removeItem('findit_token')
    localStorage.removeItem('findit_user')
  },

  getStoredUser(): User | null {
    const raw = localStorage.getItem('findit_user')
    return raw ? JSON.parse(raw) : null
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('findit_token')
  },
}
