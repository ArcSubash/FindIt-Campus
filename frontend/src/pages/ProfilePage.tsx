import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { LogOut, Settings, Package, CheckCircle, ArrowRight, User, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { itemService } from '../services/itemService'
import { chatService } from '../services/chatService'
import type { Item, ParticipantInfo } from '../types'
import LogoutConfirmationModal from '../components/LogoutConfirmationModal'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [myItems, setMyItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [resolveItem, setResolveItem] = useState<Item | null>(null)
  const [participants, setParticipants] = useState<ParticipantInfo[]>([])
  const [resolving, setResolving] = useState(false)
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)

  useEffect(() => {
    itemService.getMyItems(0, 50).then(p => setMyItems(p.content)).finally(() => setLoading(false))
  }, [])

  const lostItems = myItems.filter(i => i.type === 'LOST')
  const foundItems = myItems.filter(i => i.type === 'FOUND')
  const returnedItems = myItems.filter(i => i.status === 'RETURNED')

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleResolveClick = async (item: Item) => {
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
      setMyItems(prev => prev.map(i => i.id === updated.id ? updated : i))
      setResolveItem(null)
    } catch (e) {
      console.error(e)
      alert('Failed to mark as resolved')
    } finally {
      setResolving(false)
    }
  }

  return (
    <div className="page-content animate-fade-up">
      <h1 className="text-title" style={{ marginBottom: 24, paddingTop: 8 }}>Profile</h1>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, padding: '16px', background: 'var(--color-border-subtle)', borderRadius: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {user?.profileImage ? (
            <img src={user.profileImage} alt={user.name} style={{ width: 60, height: 60, borderRadius: '50%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--color-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ fontSize: 24, fontWeight: 700, color: 'white' }}>{(user?.name || '?')[0]}</span>
            </div>
          )}
          <div>
            <p style={{ fontWeight: 700, fontSize: 18, margin: '0 0 3px' }}>{user?.name}</p>
            <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: '0 0 3px' }}>{user?.email}</p>
            {user?.department && <p style={{ fontSize: 12, color: 'var(--color-text-tertiary)', margin: 0 }}>{user.department}</p>}
            {user?.role === 'ADMIN' && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 4, fontSize: 11, fontWeight: 600, color: 'var(--color-accent)', background: 'var(--color-accent-light)', padding: '2px 8px', borderRadius: 20 }}>
                <Shield size={10} /> Admin
              </span>
            )}
          </div>
        </div>
        
        <button onClick={() => setIsLogoutModalOpen(true)} className="btn btn-ghost" style={{ padding: 8, height: 'auto', color: 'var(--color-error)' }} aria-label="Log out">
          <LogOut size={20} />
        </button>
      </div>


      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 24 }}>
        {[
          { label: 'Lost', value: lostItems.length },
          { label: 'Found', value: foundItems.length },
          { label: 'Helped Return', value: user?.returnedCount || 0 },
        ].map(stat => (
          <div key={stat.label} style={{ background: 'var(--color-border-subtle)', borderRadius: 14, padding: '14px 10px', textAlign: 'center' }}>
            <p style={{ fontWeight: 700, fontSize: 22, margin: '0 0 3px' }}>{stat.value}</p>
            <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: 0 }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* My items sections */}
      {[
        { title: 'My lost items', items: lostItems },
        { title: 'My found items', items: foundItems },
      ].map(section => section.items.length > 0 && (
        <div key={section.title} style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <p className="section-title" style={{ margin: 0 }}>{section.title}</p>
            <Link to={`/profile/items?type=${section.title.includes('lost') ? 'lost' : 'found'}`} style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-accent)', textDecoration: 'none' }}>
              See all
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {section.items.map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--color-border-subtle)', overflow: 'hidden', flexShrink: 0, cursor: 'pointer' }} onClick={() => navigate(`/items/${item.id}`)}>
                  {item.images?.[0] ? <img src={item.images[0]} alt="" className="img-cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📦</div>}
                </div>
                <div style={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => navigate(`/items/${item.id}`)}>
                  <p style={{ fontWeight: 500, fontSize: 14, margin: '0 0 3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</p>
                  <span className={`badge badge-${item.status?.toLowerCase()}`}>{item.status}</span>
                </div>
                {item.status === 'ACTIVE' && (
                  <button onClick={(e) => { e.stopPropagation(); handleResolveClick(item); }} style={{ padding: '6px 12px', borderRadius: 8, background: 'var(--color-accent)', color: 'white', border: 'none', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                    Resolve
                  </button>
                )}
                {item.status === 'PENDING_RETURN_APPROVAL' && (
                  <button onClick={async (e) => {
                    e.stopPropagation()
                    try {
                      const res = await itemService.forceResolve(item.id)
                      setMyItems(prev => prev.map(i => i.id === res.id ? res : i))
                    } catch (err: any) {
                      alert(err.response?.data?.message || 'Failed to force close. (Must wait 1 week)')
                    }
                  }} style={{ padding: '6px 12px', borderRadius: 8, background: 'var(--color-border)', color: 'var(--color-text-primary)', border: 'none', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                    Force Close
                  </button>
                )}
                <ArrowRight size={16} color="var(--color-text-tertiary)" style={{ cursor: 'pointer', marginLeft: 8 }} />
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
        {user?.role === 'ADMIN' && (
          <button onClick={() => navigate('/admin')} className="btn btn-outline btn-full" style={{ justifyContent: 'flex-start', gap: 12 }}>
            <Shield size={18} /> Admin Dashboard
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

      <LogoutConfirmationModal 
        isOpen={isLogoutModalOpen} 
        onConfirm={handleLogout} 
        onCancel={() => setIsLogoutModalOpen(false)} 
      />
    </div>
  )
}
