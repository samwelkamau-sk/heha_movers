import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth'
import Icon from '../components/Icon'

export default function AdminLogin() {
  const navigate = useNavigate()
  const { login, logout } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    try {
      const user = await login(
        formData.get('email'),
        formData.get('password')
      )

      if (user.role !== 'admin') {
        logout()
        setError('Please sign in with an administrator account.')
        return
      }

      navigate('/admin')
    } catch (err) {
      setError(err.response?.data?.error || 'Admin login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <header style={{ position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 50 }}>
        <div className="flex items-center justify-between" style={{ maxWidth: 1280, margin: '0 auto', padding: '16px var(--margin-mobile, 16px)' }}>
          <Link to="/welcome" className="flex items-center" style={{ gap: 8 }}>
            <Icon name="local_shipping" fill style={{ fontSize: 28, color: 'var(--primary)' }} />
            <span style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary)' }}>SmartMove</span>
          </Link>
          <Link to="/welcome" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-2)' }}>
            Change role
          </Link>
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--margin-mobile, 16px)' }}>
        <div className="card" style={{ maxWidth: 448, width: '100%', padding: 'var(--lg, 40px)', border: '1px solid var(--border-soft)', boxShadow: '0 10px 30px rgba(26,43,72,0.12)' }}>
          <div className="text-center" style={{ marginBottom: 'var(--lg, 40px)' }}>
            <div
              className="inline-flex items-center"
              style={{ gap: 8, background: 'var(--primary-container)', color: '#fff', padding: '6px 12px', borderRadius: 9999, marginBottom: 16 }}
            >
              <Icon name="admin_panel_settings" fill style={{ fontSize: 18, color: 'var(--accent)' }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Administrator Access
              </span>
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>Admin Login</h1>
            <p style={{ fontSize: '1rem', color: 'var(--text-2)' }}>
              Sign in to review platform analytics, bookings, and operations.
            </p>
          </div>

          <form className="space-y-md" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="admin-email">Admin Email</label>
              <div className="input-wrap">
                <Icon name="mail" />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  className="input"
                  placeholder="admin@demo.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="admin-password">Password</label>
              <div className="input-wrap">
                <Icon name="lock" />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{ position: 'absolute', right: 14, background: 'none', border: 'none', color: 'var(--text-2)', display: 'flex' }}
                >
                  <Icon name={showPassword ? 'visibility_off' : 'visibility'} style={{ fontSize: 20 }} />
                </button>
              </div>
            </div>

            <div
              style={{
                background: 'rgba(3,22,50,0.06)',
                border: '1px solid var(--border-soft)',
                borderRadius: 'var(--radius-sm)',
                padding: 12,
                display: 'flex',
                gap: 8,
                alignItems: 'flex-start',
              }}
            >
              <Icon name="shield_lock" style={{ fontSize: 20, color: 'var(--primary)' }} />
              <p style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>
                Admin sessions are limited to accounts with the administrator role.
              </p>
            </div>

            {error && (
              <div style={{ color: 'var(--danger)', fontSize: '0.82rem', background: 'var(--error-container, #ffdad6)', padding: '10px 12px', borderRadius: 'var(--radius-sm)' }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Icon name="login" style={{ fontSize: 18 }} />
              {loading ? 'Signing in...' : 'Login to Admin'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
