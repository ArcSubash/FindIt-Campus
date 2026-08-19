import api from './api'
import type { Location, AdminStats } from '../types'

export const locationService = {
  async getAll(): Promise<Location[]> {
    const res = await api.get<Location[]>('/locations')
    return res.data
  },
}

export const adminService = {
  async getStats(): Promise<AdminStats> {
    const res = await api.get<AdminStats>('/admin/stats')
    return res.data
  },
  
  async searchUsers(query: string, page = 0, size = 20): Promise<import('../types').Page<import('../types').AdminUserResponse>> {
    const res = await api.get(`/admin/users`, { params: { query, page, size } })
    return res.data
  },

  async searchMatches(page = 0, size = 20): Promise<import('../types').Page<import('../types').Match>> {
    const res = await api.get(`/admin/matches`, { params: { page, size } })
    return res.data
  }
}
