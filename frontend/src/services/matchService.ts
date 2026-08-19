import api from './api'
import type { Match } from '../types'

export const matchService = {
  async getMyMatches(): Promise<Match[]> {
    const res = await api.get<Match[]>('/matches')
    return res.data
  },

  async getById(id: string): Promise<Match> {
    const res = await api.get<Match>(`/matches/${id}`)
    return res.data
  },

  async getByItem(itemId: string): Promise<Match[]> {
    const res = await api.get<Match[]>(`/matches/item/${itemId}`)
    return res.data
  },

  async updateStatus(id: string, status: string): Promise<Match> {
    const res = await api.patch<Match>(`/matches/${id}/status`, { status })
    return res.data
  },
}
