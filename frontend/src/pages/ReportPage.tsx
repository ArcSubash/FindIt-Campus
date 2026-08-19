import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Camera, Upload, X, CheckCircle, MapPin, Calendar, ChevronRight, Loader2 } from 'lucide-react'
import { itemService } from '../services/itemService'
import { locationService } from '../services/locationService'
import type { Location, AnalysisResult, ItemType } from '../types'

const STEPS = ['Type', 'Photo', 'Description', 'Location', 'Date', 'Review']
const CATEGORIES = ['bag', 'phone', 'laptop', 'wallet', 'id card', 'keys', 'bottle', 'umbrella', 'watch', 'earphones', 'headphones', 'calculator', 'charger', 'power bank', 'book', 'electronics', 'other']

const getLocalDateTimeString = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};

interface FormState {
  type: ItemType | ''
  images: string[]
  title: string
  description: string
  category: string
  objectType: string
  color: string
  brand: string
  locationId: string
  locationName: string
  dateTime: string
}

export default function ReportPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormState>({
    type: (searchParams.get('type')?.toUpperCase() || '') as ItemType | '',
    images: [], title: '', description: '', category: '', objectType: '',
    color: '', brand: '', locationId: '', locationName: '',
    dateTime: getLocalDateTimeString(),
  })
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [locations, setLocations] = useState<Location[]>([])
  const [uploading, setUploading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    locationService.getAll().then(setLocations).catch(() => {})
    if (form.type) setStep(1)
  }, [])

  const set = (key: keyof FormState) => (val: string) =>
    setForm(prev => ({ ...prev, [key]: val }))

  const handleImageUpload = async (files: FileList | null) => {
    if (!files) return
    setUploading(true)
    setError('')
    try {
      const urls: string[] = []
      for (const file of Array.from(files).slice(0, 3)) {
        const url = await itemService.uploadImage(file)
        urls.push(url)
      }
      setForm(prev => ({ ...prev, images: [...prev.images, ...urls] }))
    } catch {
      setError('Failed to upload image. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const handleAnalyze = async () => {
    if (!form.description.trim()) return
    setAnalyzing(true)
    try {
      const result = await itemService.analyze(form.description)
      setAnalysis(result)
      setForm(prev => ({
        ...prev,
        category: result.category || prev.category,
        objectType: result.objectType || prev.objectType,
        color: result.color || prev.color,
        brand: result.brand || prev.brand,
        title: result.title || prev.title,
      }))
    } catch {
      // Silent fail — user can still proceed
    } finally {
      setAnalyzing(false)
    }
  }

  const handleSubmit = async () => {
    if (!form.type || !form.title.trim()) {
      setError('Please fill in all required fields.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const item = await itemService.create({
        type: form.type as ItemType,
        title: form.title,
        description: form.description,
        category: form.category,
        objectType: form.objectType,
        color: form.color,
        brand: form.brand,
        locationId: form.locationId,
        locationName: form.locationName,
        dateTime: form.dateTime ? new Date(form.dateTime).toISOString() : undefined,
        images: form.images,
      })
      navigate(`/items/${item.id}`)
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit report. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const canNext = () => {
    if (step === 0) return !!form.type
    if (step === 3) return !!form.locationId
    if (step === 5) return !!form.title.trim()
    return true
  }

  return (
    <div style={{ width: '100%', minHeight: '100dvh', background: 'var(--color-surface)', display: 'flex', flexDirection: 'column', maxWidth: 428, margin: '0 auto' }}>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 16px 0', position: 'sticky', top: 0, background: 'var(--color-surface)', zIndex: 10 }}>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => step > 0 ? setStep(step - 1) : navigate(-1)}
          style={{ padding: '8px', height: 40, width: 40 }}
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 2 }}>Step {step + 1} of {STEPS.length}</p>
          <p style={{ fontWeight: 600, fontSize: 15, margin: 0 }}>{STEPS[step]}</p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="step-indicator" style={{ padding: '12px 16px 0', marginBottom: 0 }}>
        {STEPS.map((_, i) => (
          <div key={i} className={`step-dot ${i === step ? 'active' : i < step ? 'done' : ''}`} />
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: '24px 16px', overflowY: 'auto' }}>
        {error && (
          <div style={{ background: 'var(--color-error-light)', border: '1px solid #FECACA', borderRadius: 12, padding: '12px 14px', marginBottom: 16 }}>
            <p style={{ color: 'var(--color-error)', fontSize: 14, margin: 0 }}>{error}</p>
          </div>
        )}

        {/* Step 0: Type */}
        {step === 0 && (
          <div>
            <h2 className="text-title" style={{ marginBottom: 8 }}>What happened?</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 15, marginBottom: 24 }}>Select what you'd like to report.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(['LOST', 'FOUND'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => { setForm(f => ({ ...f, type: t })); setStep(1) }}
                  style={{
                    width: '100%',
                    padding: '20px 20px',
                    border: `2px solid ${form.type === t ? 'var(--color-accent)' : 'var(--color-border)'}`,
                    borderRadius: 16,
                    background: form.type === t ? 'var(--color-accent-light)' : 'var(--color-surface)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    transition: 'all 0.15s',
                  }}
                >
                  <span style={{ fontSize: 32 }}>{t === 'LOST' ? '🔍' : '🤝'}</span>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: 16, margin: '0 0 4px' }}>I {t === 'LOST' ? 'lost' : 'found'} something</p>
                    <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: 0 }}>
                      {t === 'LOST' ? 'Report an item you have lost on campus' : 'Report an item you found on campus'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Photo */}
        {step === 1 && (
          <div>
            <h2 className="text-title" style={{ marginBottom: 8 }}>Add a photo</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 15, marginBottom: 24 }}>A photo helps identify the item. You can skip this step.</p>

            {form.images.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
                {form.images.map((img, i) => (
                  <div key={i} style={{ position: 'relative', aspectRatio: '1', borderRadius: 12, overflow: 'hidden' }}>
                    <img src={img} alt="" className="img-cover" />
                    <button
                      onClick={() => setForm(f => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                      style={{ position: 'absolute', top: 6, right: 6, width: 24, height: 24, background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}
                      aria-label="Remove image"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={e => handleImageUpload(e.target.files)} />

            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading || form.images.length >= 3}
              style={{ width: '100%', height: 120, border: '2px dashed var(--color-border)', borderRadius: 16, background: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--color-text-secondary)' }}
            >
              {uploading ? <Loader2 size={24} style={{ animation: 'spin 1s linear infinite' }} /> : <Upload size={24} />}
              <span style={{ fontSize: 14 }}>{uploading ? 'Uploading...' : 'Tap to add photo'}</span>
              <span style={{ fontSize: 12 }}>JPEG, PNG up to 10MB</span>
            </button>
          </div>
        )}

        {/* Step 2: Description */}
        {step === 2 && (
          <div>
            <h2 className="text-title" style={{ marginBottom: 8 }}>Describe the item</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 15, marginBottom: 20 }}>Include color, brand, and any distinctive features.</p>

            <div className="form-group">
              <label className="form-label" htmlFor="description">Description</label>
              <textarea
                id="description"
                className="textarea"
                placeholder={form.type === 'LOST'
                  ? 'e.g. Black HP laptop bag with a blue Spider-Man sticker'
                  : 'e.g. Found a black HP laptop bag near the library entrance'}
                value={form.description}
                onChange={e => set('description')(e.target.value)}
                style={{ minHeight: 120 }}
              />
            </div>

            {form.description.trim().length > 10 && !analysis && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={handleAnalyze}
                disabled={analyzing}
                style={{ marginBottom: 16 }}
              >
                {analyzing ? <><Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing...</> : '✨ Detect item details'}
              </button>
            )}

            {analysis && (
              <div style={{ background: 'var(--color-border-subtle)', borderRadius: 14, padding: 14, marginBottom: 16 }}>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: 'var(--color-text-primary)' }}>Detected details</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {analysis.category && <span className="tag">Category: {analysis.category}</span>}
                  {analysis.color && <span className="tag">Color: {analysis.color}</span>}
                  {analysis.brand && <span className="tag">Brand: {analysis.brand}</span>}
                  {analysis.objectType && <span className="tag">Type: {analysis.objectType}</span>}
                </div>
                <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 8, marginBottom: 0 }}>You can adjust these below</p>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="title">Item title <span style={{ color: 'var(--color-error)' }}>*</span></label>
              <input id="title" className="input" placeholder="e.g. Black HP Laptop Bag" value={form.title} onChange={e => set('title')(e.target.value)} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="color">Color</label>
                <input id="color" className="input" placeholder="e.g. Black" value={form.color} onChange={e => set('color')(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="brand">Brand</label>
                <input id="brand" className="input" placeholder="e.g. HP" value={form.brand} onChange={e => set('brand')(e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="category">Category</label>
              <select id="category" className="input" value={form.category} onChange={e => set('category')(e.target.value)}>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c} style={{ textTransform: 'capitalize' }}>{c}</option>)}
              </select>
            </div>
          </div>
        )}

        {/* Step 3: Location */}
        {step === 3 && (
          <div>
            <h2 className="text-title" style={{ marginBottom: 8 }}>Where?</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 15, marginBottom: 24 }}>Select the campus location.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {locations.map(loc => (
                <button
                  key={loc.id}
                  onClick={() => setForm(f => ({ ...f, locationId: loc.id, locationName: loc.name }))}
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: `1.5px solid ${form.locationId === loc.id ? 'var(--color-accent)' : 'var(--color-border)'}`,
                    borderRadius: 14,
                    background: form.locationId === loc.id ? 'var(--color-accent-light)' : 'var(--color-surface)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    transition: 'all 0.15s',
                  }}
                >
                  <MapPin size={18} color={form.locationId === loc.id ? 'var(--color-accent)' : 'var(--color-text-secondary)'} style={{ flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 500, margin: '0 0 2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{loc.name}</p>
                    {loc.description && <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{loc.description}</p>}
                  </div>
                  {form.locationId === loc.id && <CheckCircle size={18} color="var(--color-accent)" style={{ marginLeft: 'auto', flexShrink: 0 }} />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Date/Time */}
        {step === 4 && (
          <div>
            <h2 className="text-title" style={{ marginBottom: 8 }}>When?</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 15, marginBottom: 24 }}>When did you {form.type === 'LOST' ? 'lose' : 'find'} this item?</p>
            <div style={{ background: 'var(--color-surface)', border: '1.5px solid var(--color-border)', borderRadius: 14, padding: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="datetime" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Calendar size={16} color="var(--color-text-secondary)" />
                  Date and time
                </label>
                <input
                  id="datetime"
                  className="input"
                  style={{ marginTop: 8, width: '100%', border: 'none', background: 'var(--color-border-subtle)' }}
                  type="datetime-local"
                  value={form.dateTime}
                  max={getLocalDateTimeString()}
                  onChange={e => set('dateTime')(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Review */}
        {step === 5 && (
          <div>
            <h2 className="text-title" style={{ marginBottom: 8 }}>Review</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 15, marginBottom: 20 }}>Check your details before submitting.</p>

            {form.images.length > 0 && (
              <div style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto' }}>
                {form.images.map((img, i) => (
                  <div key={i} style={{ width: 80, height: 80, borderRadius: 12, overflow: 'hidden', flexShrink: 0 }}>
                    <img src={img} alt="" className="img-cover" />
                  </div>
                ))}
              </div>
            )}

            <div style={{ background: 'var(--color-border-subtle)', borderRadius: 16, overflow: 'hidden' }}>
              {[
                { label: 'Type', value: form.type },
                { label: 'Title', value: form.title },
                { label: 'Category', value: form.category },
                { label: 'Color', value: form.color },
                { label: 'Brand', value: form.brand },
                { label: 'Location', value: form.locationName },
                { label: 'Date', value: form.dateTime ? new Date(form.dateTime).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }) : '' },
              ].filter(r => r.value).map((row, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--color-border)', alignItems: 'flex-start', gap: 16 }}>
                  <span style={{ fontSize: 14, color: 'var(--color-text-secondary)', flexShrink: 0, marginTop: 2 }}>{row.label}</span>
                  <span style={{ fontSize: 14, fontWeight: 500, textTransform: row.label === 'Date' ? 'none' : 'capitalize', textAlign: 'right', wordBreak: 'break-word' }}>{row.value}</span>
                </div>
              ))}
              {form.description && (
                <div style={{ padding: '12px 16px' }}>
                  <span style={{ fontSize: 14, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 4 }}>Description</span>
                  <span style={{ fontSize: 14 }}>{form.description}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom action */}
      <div style={{ padding: '16px', paddingBottom: 'calc(16px + var(--safe-area-inset-bottom))', background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)' }}>
        {step < 5 ? (
          <div style={{ display: 'flex', gap: 12 }}>
            {step === 1 && (
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setStep(step + 1)}>
                Skip photo
              </button>
            )}
            <button
              className="btn btn-primary"
              style={{ flex: 2 }}
              onClick={() => { if (step === 2 && !analysis && form.description.trim()) handleAnalyze(); setStep(step + 1) }}
              disabled={!canNext()}
            >
              Continue <ChevronRight size={18} />
            </button>
          </div>
        ) : (
          <button
            className="btn btn-primary btn-full"
            onClick={handleSubmit}
            disabled={submitting || !form.title.trim()}
          >
            {submitting ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Submitting...</> : `Submit ${form.type === 'LOST' ? 'lost' : 'found'} report`}
          </button>
        )}
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
