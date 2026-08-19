import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Search, Package } from 'lucide-react'
import { itemService } from '../services/itemService'
import type { Item } from '../types'

export default function MyItemsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const type = searchParams.get('type') || 'lost' // 'lost' or 'found'
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  useEffect(() => {
    itemService.getMyItems(0, 500).then(p => {
      const filtered = p.content.filter(i => i.type === type.toUpperCase())
      setItems(filtered)
    }).finally(() => setLoading(false))
  }, [type])

  const filteredItems = items.filter(i => 
    i.title.toLowerCase().includes(query.toLowerCase()) || 
    i.status.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="page-content animate-fade-up">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, paddingTop: 8 }}>
        <button onClick={() => navigate(-1)} className="btn btn-ghost" style={{ padding: 8, height: 'auto', marginLeft: -8 }}>
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-title" style={{ margin: 0 }}>My {type === 'lost' ? 'Lost' : 'Found'} Items</h1>
      </div>

      <div style={{ position: 'relative', marginBottom: 24 }}>
        <Search size={20} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
        <input
          type="text"
          placeholder="Search my items..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="input"
          style={{ width: '100%', paddingLeft: 44 }}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><div className="spinner" /></div>
      ) : filteredItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 16px', color: 'var(--color-text-secondary)' }}>
          <Package size={48} strokeWidth={1.5} style={{ marginBottom: 16, opacity: 0.4 }} />
          <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 8 }}>No items found</p>
          <p style={{ fontSize: 14 }}>{query ? 'No items match your search.' : `You have no ${type} items yet.`}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filteredItems.map(item => (
            <div key={item.id} onClick={() => navigate(`/items/${item.id}`)} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', background: 'var(--color-surface)', borderRadius: 16, cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ width: 60, height: 60, borderRadius: 12, background: 'var(--color-border-subtle)', overflow: 'hidden', flexShrink: 0 }}>
                {item.images?.[0] ? <img src={item.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>📦</div>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: 16, margin: '0 0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className={`badge badge-${item.status?.toLowerCase()}`}>{item.status}</span>
                  <span style={{ fontSize: 12, color: 'var(--color-text-tertiary)' }}>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
