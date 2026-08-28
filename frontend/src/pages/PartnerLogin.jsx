import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth'
import Icon from '../components/Icon'

export default function PartnerLogin() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(
        document.getElementById('email').value,
        document.getElementById('password').value
      )
      navigate(user.role === 'admin' ? '/admin' : '/mover/jobs')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      {/* Top app bar */}
      <header style={{ position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 50 }}>
        <div
          className="flex items-center justify-between"
          style={{ maxWidth: 1280, margin: '0 auto', padding: '16px var(--margin-mobile, 16px)' }}
        >
          <div className="flex items-center" style={{ gap: 8 }}>
            <Icon name="local_shipping" fill style={{ fontSize: 28, color: 'var(--primary)' }} />
            <span style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary)' }}>SmartMove</span>
          </div>
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--margin-mobile, 16px)' }}>
        <div
          className="card"
          style={{ maxWidth: 448, width: '100%', padding: 'var(--lg, 40px)', border: '1px solid var(--border-soft)', boxShadow: '0 10px 30px rgba(26,43,72,0.12)' }}
        >
          <div className="text-center" style={{ marginBottom: 'var(--lg, 40px)' }}>
            <div
              className="inline-flex items-center"
              style={{ gap: 8, background: 'var(--surface-container)', padding: '6px 12px', borderRadius: 9999, marginBottom: 16 }}
            >
              <Icon name="shield_lock" fill style={{ fontSize: 18, color: 'var(--accent)' }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-2)' }}>
                Secure Partner Login
              </span>
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>Welcome Back</h1>
            <p style={{ fontSize: '1rem', color: 'var(--text-2)' }}>
              Access your logistics dashboard to manage your fleet and assignments.
            </p>
          </div>

          <form className="space-y-md" onSubmit={handleSubmit}>
            {/* Fleet ID */}
            <div className="form-group">
              <label className="form-label" htmlFor="fleet-id">Fleet ID</label>
              <div className="input-wrap">
                <Icon name="badge" />
                <input id="fleet-id" type="text" className="input" placeholder="Enter your Fleet ID" />
              </div>
            </div>

            {/* Employee Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="email">Employee Email</label>
              <div className="input-wrap">
                <Icon name="mail" />
                <input id="email" type="email" className="input" placeholder="name@fleetcompany.com" />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="input-wrap">
                <Icon name="lock" />
                <input
                  id="password"
                  type={show ? 'text' : 'password'}
                  className="input"
                  placeholder="••••••••"
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label="Toggle password visibility"
                  style={{ position: 'absolute', right: 14, background: 'none', border: 'none', color: 'var(--text-2)', display: 'flex' }}
                >
                  <Icon name={show ? 'visibility' : 'visibility_off'} style={{ fontSize: 20 }} />
                </button>
              </div>
              <div style={{ textAlign: 'right', marginTop: 6 }}>
                <a href="#" style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--accent-dark)' }}>Forgot password?</a>
              </div>
            </div>

            {/* Info alert */}
            <div
              style={{
                background: 'rgba(254,166,25,0.14)', border: '1px solid var(--accent)',
                borderRadius: 'var(--radius-sm)', padding: 12, display: 'flex', gap: 8, alignItems: 'flex-start',
              }}
            >
              <Icon name="info" style={{ fontSize: 20, color: 'var(--accent)' }} />
              <p style={{ fontSize: '0.82rem', color: 'var(--accent-dark)' }}>
                Ensure you are connected to the secure partner network before logging in.
              </p>
            </div>

            {error && (
              <div style={{ color: 'var(--danger)', fontSize: '0.82rem', background: 'var(--error-container, #ffdad6)', padding: '10px 12px', borderRadius: 'var(--radius-sm)' }}>
                {error}
              </div>
            )}
            <button type="submit" className="btn btn-primary" id="btn-login" disabled={loading}>
              {loading ? 'Signing in…' : 'Login to Dashboard'}
            </button>
          </form>

          <div
            style={{
              marginTop: 'var(--lg, 40px)', paddingTop: 'var(--md, 24px)', borderTop: '1px solid var(--border-soft)',
              textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8,
            }}
          >
            <a href="#" style={{ fontSize: '0.85rem', color: 'var(--text-2)' }}>
              Need help? <span style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'underline' }}>Partner Support</span>
            </a>
            <a href="#" style={{ fontSize: '0.85rem', color: 'var(--text-2)' }}>
              Not registered? <span style={{ color: 'var(--accent-dark)', fontWeight: 600, textDecoration: 'underline' }}>Onboard your fleet</span>
            </a>
          </div>
        </div>
      </main>

      <footer
        style={{
          background: 'var(--surface-container)', borderTop: '1px solid var(--border-soft)',
          display: 'flex', flexDirection: 'column', gap: 8, padding: 'var(--xl, 64px) var(--margin-mobile, 16px)',
          maxWidth: 1280, margin: '0 auto',
        }}
      >
        <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--primary)' }}>SmartMove</span>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>© 2026 SmartMove. All rights reserved.</p>
      </footer>
    </div>
  )
}
