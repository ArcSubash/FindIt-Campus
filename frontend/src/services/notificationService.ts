import api from './api'
import type { Notification, Page } from '../types'

export const notificationService = {
  async getNotifications(page = 0, size = 20): Promise<Page<Notification>> {
    const res = await api.get<Page<Notification>>('/notifications', { params: { page, size } })
    return res.data
  },

  async getUnreadCount(): Promise<number> {
    const res = await api.get<{ count: number }>('/notifications/unread-count')
    return res.data.count
  },

  async markRead(id: string): Promise<void> {
    await api.patch(`/notifications/${id}/read`)
  },

  async markAllRead(): Promise<void> {
    await api.patch('/notifications/read-all')
  },
}
