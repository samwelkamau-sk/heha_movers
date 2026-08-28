import { useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'

export default function SignInGateway() {
  const navigate = useNavigate()

  return (
    <div className="auth-page">
      <main className="flex-grow flex items-center justify-center" style={{ padding: 'var(--margin-mobile, 16px)' }}>
        <div style={{ maxWidth: 480, width: '100%' }}>
          {/* Brand */}
          <div className="text-center" style={{ marginBottom: 'var(--lg, 40px)' }}>
            <div
              className="inline-flex items-center justify-center"
              style={{
                width: 64, height: 64, borderRadius: 16,
                background: 'var(--primary-container)', color: 'var(--accent)',
                boxShadow: '0 4px 20px rgba(26,43,72,0.05)', marginBottom: 16,
              }}
            >
              <Icon name="local_shipping" fill className="" style={{ fontSize: 36 }} />
            </div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '-0.02em' }}>SmartMove</h1>
            <p style={{ fontSize: '1rem', color: 'var(--text-2)', marginTop: 4 }}>
              Welcome back. Please select your role to continue.
            </p>
          </div>

          {/* Role cards */}
          <div className="space-y-md">
            <button
              id="btn-client-gateway"
              className="gateway-card w-full"
              onClick={() => navigate('/login/client')}
              style={{ textAlign: 'left', background: 'var(--surface)' }}
            >
              <div
                className="gateway-icon"
                style={{ background: 'rgba(254,166,25,0.18)', color: 'var(--accent-dark)' }}
              >
                <Icon name="person" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text)' }}>I am moving</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-2)', marginTop: 4, paddingLeft: 0 }}>
                  Access your moving dashboard, track your logistics, and manage your relocation.
                </div>
              </div>
              <Icon name="arrow_forward" className="text-3" />
            </button>

            <button
              id="btn-mover-gateway"
              className="gateway-card w-full"
              onClick={() => navigate('/login/client')}
              style={{ textAlign: 'left', background: 'var(--surface)' }}
            >
              <div
                className="gateway-icon"
                style={{ background: 'rgba(3,22,50,0.08)', color: 'var(--primary)' }}
              >
                <Icon name="storefront" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text)' }}>I am a mover</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-2)', marginTop: 4 }}>
                  Manage your fleet, view assigned jobs, and update job statuses.
                </div>
              </div>
              <Icon name="arrow_forward" className="text-3" />
            </button>

            <button
              id="btn-admin-gateway"
              className="gateway-card w-full"
              onClick={() => navigate('/login/client')}
              style={{ textAlign: 'left', background: 'var(--surface)' }}
            >
              <div
                className="gateway-icon"
                style={{ background: 'rgba(3,22,50,0.12)', color: 'var(--primary)' }}
              >
                <Icon name="admin_panel_settings" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text)' }}>I am an admin</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-2)', marginTop: 4 }}>
                  Review platform analytics, bookings, and operational activity.
                </div>
              </div>
              <Icon name="arrow_forward" className="text-3" />
            </button>
          </div>

          {/* Footer links */}
          <div className="text-center" style={{ marginTop: 'var(--lg, 40px)' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-2)' }}>
              Don't have an account?{' '}
            <button
              id="btn-create-account"
              onClick={() => navigate('/register/client')}
              style={{ color: 'var(--primary)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem' }}
            >
              Create account
            </button>
            </p>
            <div className="flex items-center justify-center" style={{ gap: 16, marginTop: 16, fontSize: '0.82rem', color: 'var(--text-2)' }}>
              <a href="#" style={{ color: 'var(--text-2)' }}>Privacy Policy</a>
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--border)' }} />
              <a href="#" style={{ color: 'var(--text-2)' }}>Terms of Service</a>
            </div>
          </div>
        </div>
      </main>

      <footer className="auth-footer">
        <div style={{ fontWeight: 600, marginBottom: 8, color: 'var(--text-2)' }}>© 2026 SmartMove. All rights reserved.</div>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
          <a href="#" style={{ color: 'var(--text-3)' }}>Privacy Policy</a>
          <a href="#" style={{ color: 'var(--text-3)' }}>Terms of Service</a>
          <a href="#" style={{ color: 'var(--text-3)' }}>Help Center</a>
        </div>
      </footer>
    </div>
  )
}
