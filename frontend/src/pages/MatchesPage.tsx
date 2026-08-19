import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { matchService } from '../services/matchService'
import type { Match } from '../types'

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

export default function MatchesPage() {
  const navigate = useNavigate()
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    matchService.getMyMatches()
      .then(m => {
        // Filter out very low confidence matches just like HomePage
        setMatches(m.filter(x => x.score >= 40))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="page-content animate-fade-up">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, paddingTop: 8 }}>
        <button onClick={() => navigate(-1)} className="btn-icon">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-title" style={{ margin: 0 }}>All Possible Matches</h1>
      </div>

      {loading ? (
        <div>
          {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 120, marginBottom: 12, borderRadius: 16 }} />)}
        </div>
      ) : matches.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--color-text-secondary)' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🔍</div>
          <p style={{ fontSize: 16, fontWeight: 500, color: 'var(--color-text-primary)' }}>No matches found</p>
          <p style={{ fontSize: 14 }}>We haven't found any strong matches for your items yet. We'll notify you when we do!</p>
        </div>
      ) : (
        <div>
          {matches.map(m => <MatchCard key={m.id} match={m} />)}
        </div>
      )}
    </div>
  )
}
