import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Calendar, Tag, MessageCircle, User } from 'lucide-react'
import { itemService } from '../services/itemService'
import { matchService } from '../services/matchService'
import { chatService } from '../services/chatService'
import { useAuth } from '../context/AuthContext'
import type { Item, Match, ParticipantInfo } from '../types'

function formatDate(iso?: string) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }) + ' IST'
}

export default function ItemDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [item, setItem] = useState<Item | null>(null)
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)
  const [imgIndex, setImgIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)
  const [resolveItem, setResolveItem] = useState<Item | null>(null)
  const [participants, setParticipants] = useState<ParticipantInfo[]>([])
  const [resolving, setResolving] = useState(false)

  useEffect(() => {
    if (!id) return
    itemService.getById(id).then(setItem).finally(() => setLoading(false))
    matchService.getByItem(id).then(m => setMatches(m.filter(x => x.score >= 40))).catch(() => {})
  }, [id])

  if (loading) return (
    <div className="page-content">
      <div className="skeleton" style={{ height: 260, borderRadius: 16, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 24, width: '70%', marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 16, width: '50%', marginBottom: 8 }} />
    </div>
  )

  if (!item) return null

  const topMatch = matches[0]
  const canDelete = item.reporterId === user?.id || user?.role === 'ADMIN'

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post? This cannot be undone.')) return
    setIsDeleting(true)
    try {
      if (id) await itemService.delete(id)
      navigate('/', { replace: true })
    } catch (e) {
      console.error(e)
      alert('Failed to delete post.')
      setIsDeleting(false)
    }
  }

  const handleResolveClick = async () => {
    if (!item) return
    try {
      const convs = await chatService.getConversations()
      const users = new Map<string, ParticipantInfo>()
      convs.forEach(c => {
        c.participants.forEach(p => {
          if (p.id !== user?.id) users.set(p.id, p)
        })
      })
      setParticipants(Array.from(users.values()))
      setResolveItem(item)
    } catch (e) {
      console.error(e)
    }
  }

  const submitResolve = async (userId: string | null) => {
    if (!resolveItem) return
    setResolving(true)
    try {
      const updated = await itemService.resolve(resolveItem.id, userId || undefined)
      setItem(updated)
      setResolveItem(null)
    } catch (e) {
      console.error(e)
      alert('Failed to mark as resolved')
    } finally {
      setResolving(false)
    }
  }

  return (
    <div style={{ width: '100%', minHeight: '100dvh', background: 'var(--color-surface)', maxWidth: 428, margin: '0 auto' }}>
      {/* Image */}
      <div style={{ position: 'relative', height: 260, background: 'var(--color-border-subtle)' }}>
        {item.images.length > 0 ? (
          <img src={item.images[imgIndex]} alt={item.title} className="img-cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60 }}>📦</div>
        )}
        <button
          onClick={() => navigate(-1)}
          style={{ position: 'absolute', top: 16, left: 16, width: 40, height: 40, background: 'rgba(255,255,255,0.9)', border: 'none', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>
        <span className={`badge badge-${item.type?.toLowerCase()}`} style={{ position: 'absolute', top: 16, right: 16 }}>{item.type}</span>
        {item.images.length > 1 && (
          <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6 }}>
            {item.images.map((_, i) => (
              <button key={i} onClick={() => setImgIndex(i)} style={{ width: i === imgIndex ? 20 : 8, height: 8, borderRadius: 4, background: i === imgIndex ? 'white' : 'rgba(255,255,255,0.6)', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }} />
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: '20px 16px 100px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
          <h1 className="text-title" style={{ margin: 0 }}>{item.title}</h1>
          <span className={`badge badge-${item.status?.toLowerCase()}`} style={{ flexShrink: 0 }}>{item.status}</span>
        </div>

        {/* Meta */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
          {item.locationName && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-secondary)', fontSize: 14 }}>
              <MapPin size={15} /> <span>{item.locationName}</span>
            </div>
          )}
          {item.dateTime && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-secondary)', fontSize: 14 }}>
              <Calendar size={15} /> <span>{formatDate(item.dateTime)}</span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-secondary)', fontSize: 14 }}>
            <User size={15} /> <span>Reported by {item.reporterName}</span>
          </div>
        </div>

        {/* Tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
          {item.category && <span className="tag" style={{ textTransform: 'capitalize' }}>{item.category}</span>}
          {item.color && <span className="tag" style={{ textTransform: 'capitalize' }}>{item.color}</span>}
          {item.brand && <span className="tag" style={{ textTransform: 'capitalize' }}>{item.brand}</span>}
        </div>

        {/* Description */}
        {item.description && (
          <div style={{ marginBottom: 24 }}>
            <p className="section-title">Description</p>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--color-text-primary)' }}>{item.description}</p>
          </div>
        )}

        {/* Match banner */}
        {topMatch && (
          <button
            onClick={() => navigate(`/matches/${topMatch.id}`)}
            style={{ width: '100%', background: 'var(--color-accent-light)', border: '1.5px solid #C7D2FE', borderRadius: 16, padding: '16px', textAlign: 'left', cursor: 'pointer', marginBottom: 20 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontSize: 13, color: 'var(--color-accent)', fontWeight: 600, margin: '0 0 4px' }}>Possible match found</p>
                <p style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{topMatch.score}% {topMatch.classification}</p>
              </div>
              <span style={{ fontSize: 13, color: 'var(--color-accent)', fontWeight: 500 }}>View →</span>
            </div>
          </button>
        )}

        {user && item.reporterId !== user.id && item.status !== 'RETURNED' && item.status !== 'CLOSED' && (
          <button
            onClick={async () => {
              try {
                const { chatService } = await import('../services/chatService')
                const conv = await chatService.createConversation({
                  participants: [user.id, item.reporterId],
                  itemId: item.id,
                  matchId: '', // Optional in backend now
                })
                navigate(`/messages/${conv.id}`)
              } catch (e) {
                console.error(e)
                alert('Failed to start conversation')
              }
            }}
            style={{ width: '100%', background: 'white', color: 'var(--color-accent)', border: '1.5px solid var(--color-accent)', borderRadius: 16, padding: '16px', fontWeight: 600, cursor: 'pointer', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <MessageCircle size={18} />
            Message {item.type === 'LOST' ? 'Owner' : 'Finder'}
          </button>
        )}


        {canDelete && (
          <>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              style={{ width: '100%', background: '#FEE2E2', color: '#DC2626', border: 'none', borderRadius: 16, padding: '16px', fontWeight: 600, cursor: 'pointer', marginTop: 12, opacity: isDeleting ? 0.5 : 1 }}
            >
              {isDeleting ? 'Deleting...' : 'Delete Post'}
            </button>
            {item.status !== 'RETURNED' && item.status !== 'CLOSED' && item.status !== 'PENDING_RETURN_APPROVAL' && (
              <button
                onClick={handleResolveClick}
                style={{ width: '100%', background: 'var(--color-accent)', color: 'white', border: 'none', borderRadius: 16, padding: '16px', fontWeight: 600, cursor: 'pointer', marginTop: 12 }}
              >
                Resolve Post
              </button>
            )}
            {item.status === 'PENDING_RETURN_APPROVAL' && (
              <button
                onClick={async () => {
                  try {
                    const res = await itemService.forceResolve(item.id)
                    setItem(res)
                  } catch (err: any) {
                    alert(err.response?.data?.message || 'Failed to force close. (Must wait 1 week)')
                  }
                }}
                style={{ width: '100%', background: 'var(--color-border)', color: 'var(--color-text-primary)', border: 'none', borderRadius: 16, padding: '16px', fontWeight: 600, cursor: 'pointer', marginTop: 12 }}
              >
                Force Close (Must wait 1 week)
              </button>
            )}
          </>
        )}

        {item.status === 'PENDING_RETURN_APPROVAL' && item.returnRequestedTo === user?.id && (
          <button
            onClick={async () => {
              try {
                const updated = await itemService.acceptReturn(item.id)
                setItem(updated)
                alert('Return accepted! Credit given to the founder.')
              } catch (e) {
                console.error(e)
                alert('Failed to accept return')
              }
            }}
            style={{ width: '100%', background: 'var(--color-accent)', color: 'white', border: 'none', borderRadius: 16, padding: '16px', fontWeight: 600, cursor: 'pointer', marginTop: 12 }}
          >
            Accept Return
          </button>
        )}

        {item.status === 'RETURNED' && item.type === 'FOUND' && item.reporterId !== user?.id && (
          <button
            disabled
            style={{ width: '100%', background: 'var(--color-border)', color: 'var(--color-text-secondary)', border: 'none', borderRadius: 16, padding: '16px', fontWeight: 600, marginTop: 12, cursor: 'not-allowed' }}
          >
            Accepted
          </button>
        )}
      </div>

      {/* Resolve Modal */}
      {resolveItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <div style={{ background: 'var(--color-surface)', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxWidth: 428, margin: '0 auto', width: '100%', animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)', paddingBottom: 'calc(24px + var(--safe-area-inset-bottom))' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 20 }}>{resolveItem.type === 'LOST' ? 'Who returned this to you?' : 'Who did you return this to?'}</h3>
            <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', marginBottom: 20 }}>
              Select the person who helped return this item so they can get credit on their profile!
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: '50vh', overflowY: 'auto', marginBottom: 20 }}>
              {participants.map(p => (
                <button
                  key={p.id}
                  onClick={() => submitResolve(p.id)}
                  disabled={resolving}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--color-border-subtle)', border: 'none', padding: 12, borderRadius: 12, cursor: 'pointer', textAlign: 'left' }}
                >
                  {p.profileImage ? (
                    <img src={p.profileImage} alt={p.name} style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--color-accent)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                      {p.name[0]?.toUpperCase()}
                    </div>
                  )}
                  <span style={{ fontWeight: 600, fontSize: 15 }}>{p.name}</span>
                </button>
              ))}
              {participants.length === 0 && (
                <p style={{ fontSize: 14, color: 'var(--color-text-tertiary)', textAlign: 'center', padding: '20px 0' }}>No recent chats found.</p>
              )}
            </div>

            <button
              onClick={() => submitResolve(null)}
              disabled={resolving}
              className="btn btn-outline btn-full"
            >
              Close without specifying
            </button>
            <button
              onClick={() => setResolveItem(null)}
              className="btn btn-ghost btn-full"
              style={{ marginTop: 8 }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}


    </div>
  )
}
