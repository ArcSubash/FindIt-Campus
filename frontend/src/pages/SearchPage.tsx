import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Filter, X, MapPin, ArrowRight } from 'lucide-react'
import { itemService } from '../services/itemService'
import { locationService } from '../services/locationService'
import type { Item, Location } from '../types'

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

const CATEGORIES = ['bag', 'phone', 'laptop', 'wallet', 'id card', 'keys', 'bottle', 'umbrella', 'watch', 'earphones', 'calculator', 'charger', 'power bank', 'electronics', 'other']

function ItemCard({ item, onClick }: { item: Item; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left' }}>
      <div style={{ display: 'flex', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--color-border-subtle)', alignItems: 'center' }}>
        {item.images?.[0] ? (
          <div style={{ width: 60, height: 60, borderRadius: 12, overflow: 'hidden', flexShrink: 0, background: 'var(--color-border-subtle)' }}>
            <img src={item.images[0]} alt={item.title} className="img-cover" />
          </div>
        ) : (
          <div style={{ width: 60, height: 60, borderRadius: 12, background: 'var(--color-border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 24 }}>
            📦
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <span className={`badge badge-${item.type?.toLowerCase()}`}>{item.type}</span>
            {item.status !== 'ACTIVE' && <span className={`badge badge-${item.status?.toLowerCase()}`}>{item.status}</span>}
          </div>
          <p style={{ fontWeight: 600, fontSize: 15, margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--color-text-secondary)' }}>
            {item.locationName && <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}><MapPin size={11} />{item.locationName}</span>}
            {item.category && <span style={{ textTransform: 'capitalize' }}>· {item.category}</span>}
          </div>
        </div>
        <ArrowRight size={16} color="var(--color-text-tertiary)" />
      </div>
    </button>
  )
}

export default function SearchPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState({ type: '', category: '', locationId: '', status: '' })
  const [showFilters, setShowFilters] = useState(false)
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(false)
  const [locations, setLocations] = useState<Location[]>([])
  const debouncedQuery = useDebounce(query, 350)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    locationService.getAll().then(setLocations).catch(() => {})
  }, [])

  const search = useCallback(async () => {
    setLoading(true)
    try {
      const result = await itemService.search({
        q: debouncedQuery || undefined,
        type: filters.type || undefined,
        category: filters.category || undefined,
        locationId: filters.locationId || undefined,
        status: filters.status || undefined,
        page: 0,
        size: 30,
      })
      setItems(result.content)
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [debouncedQuery, filters])

  useEffect(() => { search() }, [search])

  const activeFilters = Object.values(filters).filter(Boolean).length
  const clearFilters = () => setFilters({ type: '', category: '', locationId: '', status: '' })

  return (
    <div className="page-content animate-fade-up">
      {/* Header */}
      <div style={{ marginBottom: 16, paddingTop: 8 }}>
        <h1 className="text-title" style={{ marginBottom: 16 }}>Search</h1>

        {/* Search input */}
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }} />
          <input
            ref={inputRef}
            className="input"
            style={{ paddingLeft: 44, paddingRight: query ? 44 : 16 }}
            placeholder="Search by name, brand, color..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
            aria-label="Search items"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)', display: 'flex' }}
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Filters row */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn btn-sm ${activeFilters > 0 ? 'btn-secondary' : 'btn-outline'}`}
            aria-expanded={showFilters}
          >
            <Filter size={14} />
            Filters {activeFilters > 0 && `(${activeFilters})`}
          </button>

          {filters.type && (
            <span className="tag" style={{ cursor: 'pointer' }} onClick={() => setFilters(f => ({ ...f, type: '' }))}>
              {filters.type} <X size={12} />
            </span>
          )}
          {filters.category && (
            <span className="tag" style={{ cursor: 'pointer', textTransform: 'capitalize' }} onClick={() => setFilters(f => ({ ...f, category: '' }))}>
              {filters.category} <X size={12} />
            </span>
          )}
          {filters.status && (
            <span className="tag" style={{ cursor: 'pointer' }} onClick={() => setFilters(f => ({ ...f, status: '' }))}>
              {filters.status} <X size={12} />
            </span>
          )}
        </div>

        {/* Filter sheet */}
        {showFilters && (
          <div style={{ background: 'var(--color-border-subtle)', borderRadius: 16, padding: 16, marginTop: 12 }}>
            <div style={{ marginBottom: 14 }}>
              <p className="form-label" style={{ marginBottom: 8 }}>Type</p>
              <div style={{ display: 'flex', gap: 8 }}>
                {['LOST', 'FOUND'].map(t => (
                  <button
                    key={t}
                    onClick={() => setFilters(f => ({ ...f, type: f.type === t ? '' : t }))}
                    className={`btn btn-sm ${filters.type === t ? 'btn-primary' : 'btn-outline'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <p className="form-label" style={{ marginBottom: 8 }}>Status</p>
              <div style={{ display: 'flex', gap: 8 }}>
                {['ACTIVE', 'RETURNED'].map(s => (
                  <button
                    key={s}
                    onClick={() => setFilters(f => ({ ...f, status: f.status === s ? '' : s }))}
                    className={`btn btn-sm ${filters.status === s ? 'btn-primary' : 'btn-outline'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <p className="form-label" style={{ marginBottom: 8 }}>Category</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {CATEGORIES.map(c => (
                  <button
                    key={c}
                    onClick={() => setFilters(f => ({ ...f, category: f.category === c ? '' : c }))}
                    className={`btn btn-sm ${filters.category === c ? 'btn-primary' : 'btn-outline'}`}
                    style={{ textTransform: 'capitalize' }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="form-label" style={{ marginBottom: 8 }}>Location</p>
              <select
                className="input"
                value={filters.locationId}
                onChange={e => setFilters(f => ({ ...f, locationId: e.target.value }))}
              >
                <option value="">Any location</option>
                {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>

            {activeFilters > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={clearFilters} style={{ marginTop: 12 }}>
                <X size={14} /> Clear all filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        [1, 2, 3, 4].map(i => (
          <div key={i} style={{ display: 'flex', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--color-border-subtle)', alignItems: 'center' }}>
            <div className="skeleton" style={{ width: 60, height: 60, borderRadius: 12, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 14, width: '80%', marginBottom: 6 }} />
              <div className="skeleton" style={{ height: 12, width: '40%' }} />
            </div>
          </div>
        ))
      ) : items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--color-text-secondary)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 6 }}>
            {query || activeFilters ? 'No results found' : 'Start searching'}
          </p>
          <p style={{ fontSize: 14 }}>
            {query || activeFilters
              ? 'Try a different search or adjust your filters.'
              : 'Type a description, brand, or category to find items.'}
          </p>
        </div>
      ) : (
        <>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 8 }}>{items.length} result{items.length !== 1 ? 's' : ''}</p>
          {items.map(item => <ItemCard key={item.id} item={item} onClick={() => navigate(`/items/${item.id}`)} />)}
        </>
      )}
    </div>
  )
}
