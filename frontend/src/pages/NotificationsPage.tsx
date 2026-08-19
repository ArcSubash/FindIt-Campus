import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, ArrowRight, CheckCheck } from 'lucide-react'
import { useNotifications } from '../context/NotificationContext'
import type { Notification } from '../types'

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

export default function NotificationsPage() {
  const { notifications, markRead, markAllRead, loadNotifications } = useNotifications()
  const navigate = useNavigate()
  const [acceptedIds, setAcceptedIds] = useState<Set<string>>(new Set())

  useEffect(() => { loadNotifications() }, [])

  const handleClick = async (n: Notification) => {
    if (!n.read) await markRead(n.id)
    if (n.metadata?.matchId) navigate(`/matches/${n.metadata.matchId}`)
    else if (n.metadata?.conversationId) navigate(`/messages/${n.metadata.conversationId}`)
  }

  return (
    <div className="page-content animate-fade-up">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, paddingTop: 8 }}>
        <h1 className="text-title">Notifications</h1>
        {notifications.some(n => !n.read) && (
          <button className="btn btn-ghost btn-sm" onClick={markAllRead} style={{ gap: 4 }}>
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 16px', color: 'var(--color-text-secondary)' }}>
          <Bell size={40} strokeWidth={1.5} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 6 }}>No notifications yet</p>
          <p style={{ fontSize: 14 }}>You'll be notified when there's a match or a new message.</p>
        </div>
      ) : (
        notifications.map(n => (
          <button
            key={n.id}
            onClick={() => handleClick(n)}
            style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left' }}
          >
            <div style={{
              display: 'flex',
              gap: 12,
              padding: '14px 0',
              borderBottom: '1px solid var(--color-border-subtle)',
              alignItems: 'flex-start',
              background: n.read ? 'transparent' : 'transparent',
            }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: n.read ? 'var(--color-border-subtle)' : 'var(--color-accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bell size={18} color={n.read ? 'var(--color-text-tertiary)' : 'var(--color-accent)'} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                  <p style={{ fontWeight: n.read ? 400 : 600, fontSize: 14, margin: 0 }}>{n.title}</p>
                  {!n.read && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-accent)', flexShrink: 0 }} />}
                </div>
                <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: '0 0 4px', lineHeight: 1.5 }}>{n.message}</p>
                <span style={{ fontSize: 12, color: 'var(--color-text-tertiary)' }}>{timeAgo(n.createdAt)}</span>
                
                {n.type === 'RETURN_REQUEST' && (
                  <div style={{ marginTop: 12 }}>
                    {acceptedIds.has(n.id) ? (
                      <button
                        disabled
                        className="btn btn-sm"
                        style={{ height: 32, fontSize: 12, background: 'var(--color-border)', color: 'var(--color-text-secondary)', cursor: 'not-allowed' }}
                      >
                        Accepted
                      </button>
                    ) : (
                      <button
                        onClick={async (e) => {
                          e.stopPropagation()
                          if (!n.metadata?.itemId) return
                          try {
                            await import('../services/itemService').then(m => m.itemService.acceptReturn(n.metadata!.itemId))
                            await markRead(n.id)
                            setAcceptedIds(prev => new Set(prev).add(n.id))
                            alert('Return accepted! Credit given to the founder.')
                            navigate(`/items/${n.metadata.itemId}`)
                          } catch (err) {
                            alert('Failed to accept return')
                          }
                        }}
                        className="btn btn-primary btn-sm"
                        style={{ height: 32, fontSize: 12 }}
                      >
                        Accept Return
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </button>
        ))
      )}
    </div>
  )
}
