import api from './api'
import type { Conversation, Message } from '../types'

export const chatService = {
  async getConversations(): Promise<Conversation[]> {
    const res = await api.get<Conversation[]>('/conversations')
    return res.data
  },

  async createConversation(data: {
    matchId: string
    participants: string[]
    itemId?: string
  }): Promise<Conversation> {
    const res = await api.post<Conversation>('/conversations', data)
    return res.data
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    const res = await api.get<Message[]>(`/conversations/${conversationId}/messages`)
    return res.data
  },

  async sendMessage(conversationId: string, content: string, type = 'TEXT'): Promise<Message> {
    const res = await api.post<Message>(`/conversations/${conversationId}/messages`, { content, type })
    return res.data
  },
}
