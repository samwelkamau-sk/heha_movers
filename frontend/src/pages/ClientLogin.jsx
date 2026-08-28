import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth'
import Icon from '../components/Icon'

export default function ClientLogin() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [remember, setRemember] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(
        document.getElementById('email').value,
        document.getElementById('password').value
      )
      navigate(user.role === 'admin' ? '/admin' : user.role === 'mover' ? '/mover/jobs' : '/quotes')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '48px 16px' }}>
        {/* Brand header */}
          <div className="text-center" style={{ marginBottom: 32, maxWidth: 448, margin: '0 auto 32px' }}>
            <div className="flex items-center justify-center" style={{ gap: 8, marginBottom: 16 }}>
              <Icon name="local_shipping" fill className="" style={{ fontSize: 32, color: 'var(--primary)' }} />
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>SmartMove</span>
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text)', lineHeight: 1.2 }}>
              Welcome back! Sign in to your account.
            </h2>
            <p style={{ marginTop: 8, fontSize: '1rem', color: 'var(--text-2)' }}>Use your email and password to continue.</p>
          </div>

        <div style={{ maxWidth: 448, margin: '0 auto', width: '100%' }}>
          {/* Glass card */}
          <div
            className="card"
            style={{
              padding: '32px 24px',
              border: '1px solid var(--border-soft)',
              boxShadow: '0 4px 20px rgba(26,43,72,0.05)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute', top: -96, right: -96, width: 192, height: 192,
                background: 'var(--primary-fixed-dim)', borderRadius: '50%', filter: 'blur(48px)', opacity: 0.3, pointerEvents: 'none',
              }}
            />
            <form className="space-y-md" style={{ position: 'relative', zIndex: 1 }} onSubmit={handleSubmit}>
              {/* Email */}
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email address</label>
                <div className="input-wrap">
                  <Icon name="mail" />
                  <input id="email" name="email" type="email" className="input" placeholder="name@company.com" autoComplete="email" />
                </div>
              </div>

              {/* Password */}
              <div className="form-group">
                <label className="form-label" htmlFor="password">Password</label>
                <div className="input-wrap">
                  <Icon name="lock" />
                  <input id="password" name="password" type={showPassword ? 'text' : 'password'} className="input" placeholder="••••••••" autoComplete="current-password" style={{ paddingRight: 44 }} />
                  <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label="Toggle password visibility" style={{ position: 'absolute', right: 14, background: 'none', border: 'none', color: 'var(--text-2)', display: 'flex' }}>
                    <Icon name={showPassword ? 'visibility_off' : 'visibility'} style={{ fontSize: 20 }} />
                  </button>
                </div>
              </div>

              {/* Options */}
              <div className="flex items-center justify-between" style={{ marginBottom: 8 }}>
                <label className="flex items-center" style={{ gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    style={{ width: 16, height: 16, accentColor: 'var(--accent-dark)', cursor: 'pointer' }}
                  />
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-2)' }}>Keep me signed in</span>
                </label>
                <a href="#" id="forgot-password" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-dark)' }}>Forgot password?</a>
              </div>

              {error && (
                <div style={{ color: 'var(--danger)', fontSize: '0.82rem', background: 'var(--error-container, #ffdad6)', padding: '10px 12px', borderRadius: 'var(--radius-sm)' }}>
                  {error}
                </div>
              )}
              <button
                type="submit"
                className="btn btn-primary"
                id="btn-signin"
                style={{ marginTop: 4 }}
                disabled={loading}
              >
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            {/* Divider */}
            <div className="divider">Or continue with</div>

            {/* Social */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <a href="#" className="btn btn-outline btn-sm" style={{ width: '100%', gap: 8 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
                </svg>
                Google
              </a>
              <a href="#" className="btn btn-outline btn-sm" style={{ width: '100%', gap: 8 }}>
                <Icon name="lock" style={{ fontSize: 18 }} />
                Apple
              </a>
            </div>
          </div>

          {/* Contextual banner */}
          <div
            style={{
              marginTop: 32, borderRadius: 'var(--radius)', overflow: 'hidden', height: 192,
              border: '1px solid var(--border-soft)', position: 'relative',
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-container) 100%)',
              boxShadow: '0 4px 20px rgba(26,43,72,0.05)',
            }}
          >
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.12 }}>
              <Icon name="local_shipping" fill style={{ fontSize: 120, color: '#fff' }} />
            </div>
            <div
              style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to top, rgba(3,22,50,0.85), transparent)',
                display: 'flex', alignItems: 'flex-end', padding: 16,
              }}
            >
              <p style={{ fontWeight: 600, fontSize: '0.85rem', color: '#fff' }}>Trusted by 10,000+ families</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
