import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle, MapPin, MessageCircle } from 'lucide-react'
import { matchService } from '../services/matchService'
import { chatService } from '../services/chatService'
import { itemService } from '../services/itemService'
import { useAuth } from '../context/AuthContext'
import type { Match } from '../types'

export default function MatchDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [match, setMatch] = useState<Match | null>(null)
  const [loading, setLoading] = useState(true)
  const [contacting, setContacting] = useState(false)

  useEffect(() => {
    if (!id) return
    matchService.getById(id).then(setMatch).finally(() => setLoading(false))
  }, [id])

  const handleContact = async () => {
    if (!match || !user) return
    setContacting(true)
    try {
      const otherReporterId = match.lostItem.reporterId === user.id
        ? match.foundItem.reporterId
        : match.lostItem.reporterId

      const conv = await chatService.createConversation({
        matchId: match.id,
        participants: [user.id, otherReporterId],
        itemId: match.lostItem.id,
      })
      navigate(`/messages/${conv.id}`)
    } catch {
      setContacting(false)
    }
  }

  if (loading) return (
    <div className="page-content">
      <div className="skeleton" style={{ height: 200, borderRadius: 16, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 20, width: '60%', marginBottom: 8 }} />
    </div>
  )

  if (!match) return null

  const scoreColor = match.score >= 85
    ? 'var(--color-success)'
    : match.score >= 65
      ? 'var(--color-accent)'
      : 'var(--color-warning)'

  const isLostReporter = match.lostItem.reporterId === user?.id
  const myItem = isLostReporter ? match.lostItem : match.foundItem
  const theirItem = isLostReporter ? match.foundItem : match.lostItem

  return (
    <div style={{ width: '100%', minHeight: '100dvh', background: 'var(--color-surface)', maxWidth: 428, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px', borderBottom: '1px solid var(--color-border)' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ padding: 8, width: 40, height: 40 }} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-heading" style={{ margin: 0 }}>Possible match</h1>
      </div>

      <div style={{ padding: '20px 16px 100px' }}>
        {/* Score */}
        <div style={{ textAlign: 'center', padding: '24px 0', marginBottom: 20 }}>
          <div style={{ fontSize: 52, fontWeight: 700, color: scoreColor, lineHeight: 1 }}>{match.score}%</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: scoreColor, marginTop: 6 }}>{match.classification}</p>
        </div>

        {/* Items comparison */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Your item', item: myItem, badge: myItem.type },
            { label: 'Possible match', item: theirItem, badge: theirItem.type },
          ].map(({ label, item, badge }) => (
            <div key={label} style={{ border: '1px solid var(--color-border)', borderRadius: 14, overflow: 'hidden' }}>
              {item.images?.[0] ? (
                <div style={{ height: 80, overflow: 'hidden' }}>
                  <img src={item.images[0]} alt={item.title} className="img-cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ) : (
                <div style={{ height: 80, background: 'var(--color-border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>📦</div>
              )}
              <div style={{ padding: '10px 10px' }}>
                <p style={{ fontSize: 11, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 4px' }}>{label}</p>
                <p style={{ fontWeight: 600, fontSize: 13, margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</p>
                <span className={`badge badge-${badge?.toLowerCase()}`}>{badge}</span>
                {item.locationName && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                    <MapPin size={10} />{item.locationName}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Why it matches */}
        <div style={{ marginBottom: 24 }}>
          <p className="section-title">Why it matches</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {match.reasons.map((reason, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'var(--color-border-subtle)', borderRadius: 12 }}>
                <CheckCircle size={16} color="var(--color-success)" />
                <span style={{ fontSize: 14 }}>{reason}</span>
              </div>
            ))}
            {match.reasons.length === 0 && (
              <p style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>General description similarity</p>
            )}
          </div>
        </div>

        {/* Score breakdown */}
        <div style={{ marginBottom: 24 }}>
          <p className="section-title">Score breakdown</p>
          <div style={{ background: 'var(--color-border-subtle)', borderRadius: 16, overflow: 'hidden' }}>
            {Object.entries(match.scoreBreakdown).map(([key, val]) => (
              <div key={key} style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid var(--color-border)', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--color-text-secondary)', textTransform: 'capitalize' }}>{key}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 80, height: 4, background: 'var(--color-border)', borderRadius: 2 }}>
                    <div style={{ width: `${val * 100}%`, height: '100%', background: val >= 0.8 ? 'var(--color-success)' : val >= 0.5 ? 'var(--color-accent)' : 'var(--color-warning)', borderRadius: 2, transition: 'width 0.5s' }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 500, minWidth: 32, textAlign: 'right' }}>{Math.round(val * 100)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom action */}
      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 428, padding: '16px', paddingBottom: 'calc(16px + var(--safe-area-inset-bottom))', background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)' }}>
        <button className="btn btn-primary btn-full" onClick={handleContact} disabled={contacting}>
          <MessageCircle size={18} />
          {contacting ? 'Opening chat...' : `Contact ${isLostReporter ? 'finder' : 'owner'}`}
        </button>
      </div>
    </div>
  )
}
