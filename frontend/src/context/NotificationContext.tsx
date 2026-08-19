import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { Notification } from '../types'
import { notificationService } from '../services/notificationService'
import { useAuth } from './AuthContext'

interface NotificationContextValue {
  notifications: Notification[]
  unreadCount: number
  loadNotifications: () => Promise<void>
  markRead: (id: string) => Promise<void>
  markAllRead: () => Promise<void>
  addNotification: (n: Notification) => void
}

const NotificationContext = createContext<NotificationContextValue | null>(null)

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const page = await notificationService.getNotifications(0, 50)
      setNotifications(page.content)
      setUnreadCount(page.content.filter(n => !n.read).length)
    } catch {
      // Silent fail
    }
  }, [isAuthenticated])

  useEffect(() => {
    loadNotifications()
  }, [loadNotifications])

  const markRead = useCallback(async (id: string) => {
    await notificationService.markRead(id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
    setUnreadCount(prev => Math.max(0, prev - 1))
  }, [])

  const markAllRead = useCallback(async () => {
    await notificationService.markAllRead()
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    setUnreadCount(0)
  }, [])

  const addNotification = useCallback((n: Notification) => {
    setNotifications(prev => [n, ...prev])
    if (!n.read) setUnreadCount(prev => prev + 1)
  }, [])

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      loadNotifications,
      markRead,
      markAllRead,
      addNotification,
    }}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider')
  return ctx
}
