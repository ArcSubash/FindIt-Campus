import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '', studentId: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) { setError('Name, email and password are required.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setLoading(true)
    setError('')
    try {
      await register(form)
      navigate('/')
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--color-surface)', display: 'flex', justifyContent: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', padding: '24px', width: '100%', maxWidth: 428 }}>
        <button onClick={() => navigate('/login')} className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start', marginBottom: 16, paddingLeft: 8 }}>
          <ArrowLeft size={18} /> Back
        </button>

        <div style={{ marginBottom: 32 }}>
          <h1 className="text-display" style={{ marginBottom: 6 }}>Create account</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 15 }}>Join FindIt Campus and never lose an item again.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ flex: 1 }}>
          {error && (
            <div style={{ background: 'var(--color-error-light)', border: '1px solid #FECACA', borderRadius: 12, padding: '12px 14px', marginBottom: 16 }}>
              <p style={{ color: 'var(--color-error)', fontSize: 14, margin: 0 }}>{error}</p>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="name">Full name</label>
            <input id="name" className="input" type="text" autoComplete="name" placeholder="Your name" value={form.name} onChange={set('name')} />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">College email</label>
            <input id="reg-email" className="input" type="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" placeholder="you@college.edu" value={form.email} onChange={set('email')} />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-password"
                className="input"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={set('password')}
                style={{ paddingRight: 48 }}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)', display: 'flex' }}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="department">Department <span style={{ color: 'var(--color-text-tertiary)', fontWeight: 400 }}>(optional)</span></label>
            <input id="department" className="input" type="text" placeholder="Computer Science" value={form.department} onChange={set('department')} />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="studentId">Student ID <span style={{ color: 'var(--color-text-tertiary)', fontWeight: 400 }}>(optional)</span></label>
            <input id="studentId" className="input" type="text" placeholder="CS2024001" value={form.studentId} onChange={set('studentId')} />
          </div>

          <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? 'Creating account...' : 'Create account'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: 14, marginTop: 24 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--color-accent)', fontWeight: 500, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
