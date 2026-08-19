import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Send, ShieldCheck } from 'lucide-react'
import { chatService } from '../services/chatService'
import { useAuth } from '../context/AuthContext'
import { useWebSocket } from '../context/WebSocketContext'
import type { Message, Conversation } from '../types'

function formatTime(iso?: string) {
  if (!iso) return ''
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }) + ' IST'
}

export default function ConversationPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const { stompClient, connected } = useWebSocket()
  const navigate = useNavigate()
  const [messages, setMessages] = useState<Message[]>([])
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isTyping, setIsTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!id) return
    chatService.getMessages(id).then(msgs => {
      setMessages(msgs)
      setLoading(false)
    }).catch(() => setLoading(false))

    chatService.getConversations().then(convs => {
      setConversation(convs.find(c => c.id === id) || null)
    }).catch(() => {})
  }, [id])

  useEffect(() => {
    if (!connected || !stompClient || !id) return

    const messageSub = stompClient.subscribe('/user/queue/messages', (msg) => {
      const newMsg: Message = JSON.parse(msg.body)
      if (newMsg.conversationId === id) {
        setMessages(prev => {
          if (prev.find(m => m.id === newMsg.id)) return prev
          return [...prev, newMsg]
        })
        // Silently mark as read in backend
        if (newMsg.senderId !== user?.id) {
          chatService.getMessages(id).catch(() => {})
        }
      }
    })

    const typingSub = stompClient.subscribe(`/user/queue/typing/${id}`, (msg) => {
      const event = JSON.parse(msg.body)
      if (event.senderId !== user?.id) {
        setIsTyping(event.typing)
      }
    })

    return () => {
      messageSub.unsubscribe()
      typingSub.unsubscribe()
    }
  }, [connected, stompClient, id, user?.id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleInput = (val: string) => {
    setInput(val)
    if (connected && stompClient && id) {
      stompClient.publish({
        destination: `/app/chat/${id}/typing`,
        body: JSON.stringify({ typing: true })
      })
      
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = setTimeout(() => {
        stompClient.publish({
          destination: `/app/chat/${id}/typing`,
          body: JSON.stringify({ typing: false })
        })
      }, 2000)
    }
  }

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || !id || sending) return
    const content = input.trim()
    setInput('')
    
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    if (connected && stompClient) {
      stompClient.publish({
        destination: `/app/chat/${id}/typing`,
        body: JSON.stringify({ typing: false })
      })
    }
    setSending(true)
    try {
      const msg = await chatService.sendMessage(id, content)
      setMessages(prev => [...prev, msg])
    } catch {
      setInput(content)
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  const other = conversation?.participants.find(p => p.id !== user?.id)

  return (
    <div style={{ width: '100%', height: '100dvh', display: 'flex', flexDirection: 'column', background: 'var(--color-surface)', maxWidth: 428, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderBottom: '1px solid var(--color-border)', position: 'sticky', top: 0, background: 'var(--color-surface)', zIndex: 10 }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/messages')} style={{ padding: 8, width: 40, height: 40 }} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        {other?.profileImage ? (
          <img src={other.profileImage} alt={other.name} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--color-accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-accent)' }}>{(other?.name || '?')[0]}</span>
          </div>
        )}
        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: 600, fontSize: 15, margin: 0 }}>{other?.name || 'User'}</p>
          {conversation?.match && (
            <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              About: {conversation.match.lostItem?.title || conversation.match.foundItem?.title}
            </p>
          )}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ display: 'flex', justifyContent: i % 2 ? 'flex-end' : 'flex-start' }}>
                <div className="skeleton" style={{ height: 44, width: '60%', borderRadius: 16 }} />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--color-text-secondary)' }}>
            <ShieldCheck size={36} strokeWidth={1.5} style={{ marginBottom: 12, opacity: 0.4 }} />
            <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 6 }}>Start the conversation</p>
            <p style={{ fontSize: 13 }}>Ask about the item to verify ownership before arranging a return.</p>
          </div>
        ) : (
          messages.map(msg => {
            const isMe = msg.senderId === user?.id
            return (
              <div key={msg.id} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
                <div>
                  <div style={{
                    padding: '10px 14px',
                    borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    background: isMe ? 'var(--color-accent)' : 'var(--color-border-subtle)',
                    color: isMe ? 'white' : 'var(--color-text-primary)',
                    maxWidth: '75vw',
                    fontSize: 15,
                    lineHeight: 1.5,
                  }}>
                    {msg.content}
                    <span style={{ fontSize: 11, color: isMe ? 'rgba(255,255,255,0.8)' : 'var(--color-text-tertiary)', marginTop: 2, display: 'block', textAlign: isMe ? 'right' : 'left' }}>
                      {formatTime(msg.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            )
          })
        )}
        
        {isTyping && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 8 }}>
            <div>
              <div style={{
                padding: '12px 16px',
                borderRadius: '16px 16px 16px 4px',
                background: 'var(--color-border-subtle)',
                display: 'flex',
                alignItems: 'center',
                gap: 4
              }}>
                <div className="typing-dot" style={{ animationDelay: '0s' }} />
                <div className="typing-dot" style={{ animationDelay: '0.15s' }} />
                <div className="typing-dot" style={{ animationDelay: '0.3s' }} />
              </div>
            </div>
          </div>
        )}
        
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '12px 16px', paddingBottom: 'calc(12px + var(--safe-area-inset-bottom))', borderTop: '1px solid var(--color-border)', background: 'var(--color-surface)' }}>
        <form onSubmit={sendMessage} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            ref={inputRef}
            className="input"
            style={{ flex: 1 }}
            placeholder="Type a message..."
            value={input}
            onChange={e => handleInput(e.target.value)}
            disabled={sending}
            aria-label="Message input"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            style={{ width: 44, height: 44, border: 'none', background: 'var(--color-accent)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, opacity: (!input.trim() || sending) ? 0.5 : 1, transition: 'opacity 0.15s' }}
            aria-label="Send message"
          >
            <Send size={18} color="white" />
          </button>
        </form>
      </div>

      <style>{`
        .typing-dot {
          width: 6px;
          height: 6px;
          background-color: var(--color-text-tertiary);
          border-radius: 50%;
          animation: bounce 1.4s infinite ease-in-out both;
        }
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
      `}</style>
    </div>
  )
}
