import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Search, Bell, ArrowRight, MapPin, Clock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { itemService } from '../services/itemService'
import { matchService } from '../services/matchService'
import type { Item, Match } from '../types'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function ItemCard({ item }: { item: Item }) {
  const navigate = useNavigate()
  return (
    <button
      onClick={() => navigate(`/items/${item.id}`)}
      style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left' }}
    >
      <div style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--color-border-subtle)', alignItems: 'center' }}>
        {item.images?.[0] ? (
          <div style={{ width: 56, height: 56, borderRadius: 12, overflow: 'hidden', flexShrink: 0, background: 'var(--color-border-subtle)' }}>
            <img src={item.images[0]} alt={item.title} className="img-cover" />
          </div>
        ) : (
          <div style={{ width: 56, height: 56, borderRadius: 12, background: 'var(--color-border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ fontSize: 22 }}>📦</span>
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
            <p style={{ fontWeight: 600, fontSize: 15, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</p>
            <span className={`badge badge-${item.type.toLowerCase()}`} style={{ flexShrink: 0 }}>{item.type}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--color-text-secondary)', fontSize: 13 }}>
            {item.locationName && <><MapPin size={12} /><span>{item.locationName}</span></>}
          </div>
        </div>
        <ArrowRight size={16} color="var(--color-text-tertiary)" />
      </div>
    </button>
  )
}

function MatchCard({ match }: { match: Match }) {
  const navigate = useNavigate()
  const myItem = match.lostItem
  const otherItem = match.foundItem

  const scoreColor = match.score >= 85
    ? 'var(--color-success)'
    : match.score >= 65
      ? 'var(--color-accent)'
      : 'var(--color-warning)'

  return (
    <div
      className="card"
      style={{ padding: 16, marginBottom: 12, cursor: 'pointer' }}
      onClick={() => navigate(`/matches/${match.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && navigate(`/matches/${match.id}`)}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: scoreColor }}>{match.score}%</span>
            <span style={{ fontSize: 13, fontWeight: 500, color: scoreColor }}>{match.classification}</span>
          </div>
          <p style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{myItem?.title}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className="badge badge-found" style={{ marginBottom: 4 }}>Found</span>
          <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: 0 }}>
            {otherItem?.locationName}
          </p>
        </div>
      </div>

      {match.reasons.slice(0, 3).map((r, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 3 }}>
          <span style={{ color: 'var(--color-success)', fontSize: 14 }}>✓</span>
          <span>{r}</span>
        </div>
      ))}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginTop: 12 }}>
        <span style={{ fontSize: 13, color: 'var(--color-accent)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
          View match <ArrowRight size={14} />
        </span>
      </div>
    </div>
  )
}

export default function HomePage() {
  const { user } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const [recentItems, setRecentItems] = useState<Item[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [loadingItems, setLoadingItems] = useState(true)
  const [loadingMatches, setLoadingMatches] = useState(true)

  useEffect(() => {
    itemService.search({ page: 0, size: 6 }).then(p => {
      setRecentItems(p.content)
      setLoadingItems(false)
    }).catch(() => setLoadingItems(false))

    matchService.getMyMatches().then(m => {
      setMatches(m.filter(x => x.score >= 40).slice(0, 3))
      setLoadingMatches(false)
    }).catch(() => setLoadingMatches(false))
  }, [])

  const firstName = user?.name?.split(' ')[0] || 'there'

  return (
    <div className="page-content animate-fade-up">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, paddingTop: 8 }}>
        <div>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 2 }}>{getGreeting()},</p>
          <h1 className="text-title">{firstName}</h1>
        </div>
        <button
          onClick={() => navigate('/notifications')}
          style={{ position: 'relative', width: 44, height: 44, border: '1.5px solid var(--color-border)', borderRadius: 12, background: 'var(--color-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          aria-label="Notifications"
        >
          <Bell size={20} color="var(--color-text-primary)" />
          {unreadCount > 0 && (
            <span style={{ position: 'absolute', top: -4, right: -4, width: 18, height: 18, background: 'var(--color-error)', borderRadius: '50%', fontSize: 10, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Search */}
      <button
        onClick={() => navigate('/search')}
        style={{ width: '100%', height: 48, border: '1.5px solid var(--color-border)', borderRadius: 12, background: 'var(--color-surface)', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', cursor: 'pointer', marginBottom: 24, textAlign: 'left' }}
        aria-label="Search lost or found items"
      >
        <Search size={18} color="var(--color-text-tertiary)" />
        <span style={{ color: 'var(--color-text-tertiary)', fontSize: 15 }}>Search lost or found items...</span>
      </button>

      {/* Quick actions */}
      <div style={{ marginBottom: 28 }}>
        <p className="section-title">Quick actions</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <button
            onClick={() => navigate('/report?type=lost')}
            className="btn btn-full"
            style={{ height: 64, background: '#FEF3C7', color: '#92400E', borderRadius: 14, flexDirection: 'column', gap: 4, fontSize: 14 }}
          >
            <span style={{ fontSize: 20 }}>🔍</span>
            I Lost Something
          </button>
          <button
            onClick={() => navigate('/report?type=found')}
            className="btn btn-full"
            style={{ height: 64, background: 'var(--color-accent-light)', color: 'var(--color-accent-dark)', borderRadius: 14, flexDirection: 'column', gap: 4, fontSize: 14 }}
          >
            <span style={{ fontSize: 20 }}>🤝</span>
            I Found Something
          </button>
        </div>
      </div>

      {/* Possible matches */}
      {(!loadingMatches && matches.length > 0) && (
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <p className="section-title" style={{ margin: 0 }}>Possible matches</p>
            <Link to="/matches" style={{ fontSize: 13, color: 'var(--color-accent)', textDecoration: 'none', fontWeight: 500 }}>See all</Link>
          </div>
          {matches.map(m => <MatchCard key={m.id} match={m} />)}
        </div>
      )}

      {loadingMatches && (
        <div style={{ marginBottom: 28 }}>
          <p className="section-title">Possible matches</p>
          {[1, 2].map(i => <div key={i} className="skeleton" style={{ height: 120, marginBottom: 12, borderRadius: 16 }} />)}
        </div>
      )}

      {/* Recent reports */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <p className="section-title" style={{ margin: 0 }}>Recently reported</p>
          <Link to="/search" style={{ fontSize: 13, color: 'var(--color-accent)', textDecoration: 'none', fontWeight: 500 }}>See all</Link>
        </div>

        {loadingItems ? (
          [1, 2, 3].map(i => (
            <div key={i} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--color-border-subtle)', alignItems: 'center' }}>
              <div className="skeleton" style={{ width: 56, height: 56, borderRadius: 12, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton" style={{ height: 16, width: '70%', marginBottom: 6 }} />
                <div className="skeleton" style={{ height: 13, width: '40%' }} />
              </div>
            </div>
          ))
        ) : recentItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--color-text-secondary)' }}>
            <p style={{ fontSize: 15 }}>No reports yet.</p>
            <p style={{ fontSize: 13 }}>Be the first to report a lost or found item.</p>
          </div>
        ) : (
          recentItems.map(item => <ItemCard key={item.id} item={item} />)
        )}
      </div>
    </div>
  )
}
