import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle, ArrowRight } from 'lucide-react'
import { chatService } from '../services/chatService'
import { useAuth } from '../context/AuthContext'
import { useWebSocket } from '../context/WebSocketContext'
import type { Conversation, Message } from '../types'

function timeAgo(iso?: string) {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

export default function MessagesPage() {
  const { user } = useAuth()
  const { stompClient, connected } = useWebSocket()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)

  const loadConversations = () => {
    chatService.getConversations()
      .then(setConversations)
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadConversations()
  }, [])

  useEffect(() => {
    if (!connected || !stompClient) return
    const sub = stompClient.subscribe('/user/queue/messages', (msg) => {
      // Refresh list to pull updated unreadCounts and lastMessage
      loadConversations()
    })
    return () => sub.unsubscribe()
  }, [connected, stompClient])

  return (
    <div className="page-content animate-fade-up">
      <h1 className="text-title" style={{ marginBottom: 24, paddingTop: 8 }}>Messages</h1>

      {loading ? (
        [1, 2, 3].map(i => (
          <div key={i} style={{ display: 'flex', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--color-border-subtle)', alignItems: 'center' }}>
            <div className="skeleton" style={{ width: 52, height: 52, borderRadius: '50%', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div className="skeleton" style={{ height: 15, width: '60%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 13, width: '80%' }} />
            </div>
          </div>
        ))
      ) : conversations.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 16px', color: 'var(--color-text-secondary)' }}>
          <MessageCircle size={40} strokeWidth={1.5} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 6 }}>No conversations yet</p>
          <p style={{ fontSize: 14 }}>When you connect with someone about a match, your conversation will appear here.</p>
        </div>
      ) : (
        conversations.map(conv => {
          const other = conv.participants.find(p => p.id !== user?.id)
          return (
            <button
              key={conv.id}
              onClick={() => navigate(`/messages/${conv.id}`)}
              style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left' }}
            >
              <div style={{ display: 'flex', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--color-border-subtle)', alignItems: 'center' }}>
                {other?.profileImage ? (
                  <img src={other.profileImage} alt={other.name} style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                ) : (
                  <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--color-accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ fontSize: 20, fontWeight: 600, color: 'var(--color-accent)' }}>
                      {(other?.name || '?')[0].toUpperCase()}
                    </span>
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>{other?.name || 'User'}</span>
                    <span style={{ fontSize: 12, color: 'var(--color-text-tertiary)' }}>{timeAgo(conv.lastMessageAt)}</span>
                  </div>
                  {conv.match && (
                    <p style={{ fontSize: 12, color: 'var(--color-primary)', margin: '0 0 3px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      About: {conv.match.lostItem?.title || conv.match.foundItem?.title}
                    </p>
                  )}
                  <p style={{ fontSize: 14, color: conv.unreadCount > 0 ? 'var(--color-text-primary)' : 'var(--color-text-secondary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: conv.unreadCount > 0 ? 500 : 400 }}>
                    {conv.lastMessage || 'No messages yet'}
                  </p>
                </div>
                {conv.unreadCount > 0 ? (
                  <span style={{ width: 20, height: 20, background: 'var(--color-accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: 'white', fontWeight: 600, flexShrink: 0 }}>
                    {conv.unreadCount}
                  </span>
                ) : (
                  <ArrowRight size={16} color="var(--color-text-tertiary)" />
                )}
              </div>
            </button>
          )
        })
      )}
    </div>
  )
}
