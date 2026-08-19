import api from './api'
import type { Item, AnalysisResult, CreateItemRequest, Page } from '../types'

export const itemService = {
  async search(params: {
    q?: string
    type?: string
    category?: string
    locationId?: string
    status?: string
    page?: number
    size?: number
  }): Promise<Page<Item>> {
    const res = await api.get<Page<Item>>('/items', { params })
    return res.data
  },

  async getById(id: string): Promise<Item> {
    const res = await api.get<Item>(`/items/${id}`)
    return res.data
  },

  async create(data: CreateItemRequest): Promise<Item> {
    const res = await api.post<Item>('/items', data)
    return res.data
  },

  async update(id: string, data: Partial<CreateItemRequest & { status: string }>): Promise<Item> {
    const res = await api.patch<Item>(`/items/${id}`, data)
    return res.data
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/items/${id}`)
  },

  async resolve(id: string, resolvedWithUserId?: string): Promise<Item> {
    const res = await api.post<Item>(`/items/${id}/resolve`, { resolvedWithUserId })
    return res.data
  },

  async acceptReturn(id: string): Promise<Item> {
    const res = await api.post<Item>(`/items/${id}/accept-return`)
    return res.data
  },

  async forceResolve(id: string): Promise<Item> {
    const res = await api.post<Item>(`/items/${id}/force-resolve`)
    return res.data
  },

  async uploadImage(file: File): Promise<string> {
    const form = new FormData()
    form.append('file', file)
    const res = await api.post<string>('/items/upload-image', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  },

  async analyze(description: string): Promise<AnalysisResult> {
    const res = await api.post<AnalysisResult>('/items/analyze', { description })
    return res.data
  },

  async getMyItems(page = 0, size = 20): Promise<Page<Item>> {
    const res = await api.get<Page<Item>>('/items/my', { params: { page, size } })
    return res.data
  },
}
