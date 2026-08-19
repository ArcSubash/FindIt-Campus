import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) { setError('Please enter your email and password.'); return }
    setLoading(true)
    setError('')
    try {
      const user = await login(email, password)
      if (user.role === 'ADMIN') {
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invalid email or password. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--color-surface)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '32px 24px', maxWidth: 428, margin: '0 auto' }}>
      {/* Logo */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <div style={{ width: 36, height: 36, background: 'var(--color-accent)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: 'white', fontSize: 18, fontWeight: 700 }}>F</span>
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.5 }}>FindIt Campus</span>
        </div>
        <h1 className="text-display" style={{ marginTop: 24, marginBottom: 6 }}>Welcome back</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 15 }}>Sign in to your account</p>
      </div>

      {/* Demo hint */}
      <div style={{ background: 'var(--color-accent-light)', border: '1px solid #C7D2FE', borderRadius: 12, padding: '12px 14px', marginBottom: 24 }}>
        <p style={{ fontSize: 13, color: 'var(--color-accent-dark)', margin: 0 }}>
          <strong>Demo:</strong> subash@finditcampus.edu / password123
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <div style={{ background: 'var(--color-error-light)', border: '1px solid #FECACA', borderRadius: 12, padding: '12px 14px', marginBottom: 16 }}>
            <p style={{ color: 'var(--color-error)', fontSize: 14, margin: 0 }}>{error}</p>
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="email">Email address</label>
          <input
            id="email"
            className="input"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            placeholder="you@college.edu"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              id="password"
              className="input"
              type={showPw ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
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

        <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ marginTop: 8 }}>
          {loading ? 'Signing in...' : 'Sign in'}
          {!loading && <ArrowRight size={18} />}
        </button>
      </form>

      <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: 14, marginTop: 24 }}>
        Don't have an account?{' '}
        <Link to="/register" style={{ color: 'var(--color-accent)', fontWeight: 500, textDecoration: 'none' }}>
          Register
        </Link>
      </p>
    </div>
  )
}
