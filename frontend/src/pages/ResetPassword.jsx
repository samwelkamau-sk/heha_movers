import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import Icon from '../components/Icon'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/auth/reset-password', { email: e.target.email.value })
    } catch {
      /* always show success to avoid enumeration */
    } finally {
      setSent(true)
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
          <div className="flex items-center" style={{ gap: 8, cursor: 'pointer' }}>
            <Icon name="local_shipping" fill style={{ fontSize: 28, color: 'var(--primary)' }} />
            <span style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--primary)' }}>SmartMove</span>
          </div>
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--margin-mobile, 16px)' }}>
        <div
          className="card"
          style={{
            maxWidth: 448, width: '100%', padding: 'var(--md, 24px)', border: '1px solid var(--border-soft)',
            boxShadow: '0 4px 20px rgba(26,43,72,0.05)', textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 80, height: 80, borderRadius: '50%', margin: '0 auto 16px',
              background: 'rgba(182,199,235,0.25)', border: '1px solid var(--primary-fixed-dim)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Icon name="lock_reset" style={{ fontSize: 40, color: 'var(--primary)' }} />
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 8 }}>Reset Password</h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-2)', marginBottom: 'var(--lg, 40px)', maxWidth: 280, margin: '0 auto var(--lg, 40px)' }}>
            Enter your email address and we'll send a secure link to reset your password.
          </p>

          <form
            className="space-y-sm"
            style={{ display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'left' }}
            onSubmit={handleSubmit}
          >
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <div className="input-wrap">
                <Icon name="mail" />
                <input id="email" type="email" className="input" placeholder="you@company.com" required />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" id="btn-reset" style={{ gap: 8, marginTop: 4 }}>
              Send Reset Link
              <Icon name="arrow_forward" style={{ fontSize: 18 }} />
            </button>
          </form>

          {sent && (
            <div
              id="success-message"
              style={{
                marginTop: 'var(--md, 24px)', padding: 12, width: '100%', textAlign: 'left',
                background: 'rgba(182,199,235,0.25)', border: '1px solid var(--primary-fixed-dim)',
                borderRadius: 'var(--radius-sm)', display: 'flex', gap: 8, alignItems: 'flex-start',
              }}
            >
              <Icon name="lock_reset" style={{ fontSize: 20, color: 'var(--primary)' }} />
              <p style={{ fontSize: '0.82rem', color: 'var(--primary)' }}>
                We've sent a secure link to your registered email. Please check your inbox.
              </p>
            </div>
          )}

          <a
            href="#"
            className="flex items-center justify-center"
            style={{ marginTop: 'var(--lg, 40px)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)', gap: 8, justifyContent: 'center', display: 'flex' }}
            onClick={(e) => { e.preventDefault(); navigate('/login/client') }}
          >
            <Icon name="arrow_forward" style={{ fontSize: 18, transform: 'rotate(180deg)' }} />
            Back to Login
          </a>
        </div>
      </main>

      <footer
        style={{
          background: 'var(--surface-container)', borderTop: '1px solid var(--border-soft)',
          display: 'flex', flexDirection: 'column', gap: 8, padding: 'var(--xl, 64px) var(--margin-mobile, 16px)',
          maxWidth: 1280, margin: '0 auto',
        }}
      >
        <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--primary)' }}>SmartMove</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center', fontSize: '0.82rem', color: 'var(--text-2)' }}>
          <a href="#" style={{ color: 'var(--text-2)' }}>Privacy Policy</a>
          <a href="#" style={{ color: 'var(--text-2)' }}>Terms of Service</a>
          <a href="#" style={{ color: 'var(--text-2)' }}>Help Center</a>
          <a href="#" style={{ color: 'var(--text-2)' }}>Contact Support</a>
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>© 2026 SmartMove. All rights reserved.</div>
      </footer>
    </div>
  )
}
