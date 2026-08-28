import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/auth'
import Icon from '../components/Icon'

export default function ClientRegister() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    setLoading(true)
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
        role: 'client',
      })
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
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
            Create your account
          </h2>
          <p style={{ marginTop: 8, fontSize: '1rem', color: 'var(--text-2)' }}>Start planning your move in minutes.</p>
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
              {/* Full Name */}
              <div className="form-group">
                <label className="form-label" htmlFor="name">Full Name</label>
                <div className="input-wrap">
                  <Icon name="person" />
                  <input id="name" name="name" type="text" className="input" placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                </div>
              </div>

              {/* Email */}
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email address</label>
                <div className="input-wrap">
                  <Icon name="mail" />
                  <input id="email" name="email" type="email" className="input" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                </div>
              </div>

              {/* Phone */}
              <div className="form-group">
                <label className="form-label" htmlFor="phone">Phone (optional)</label>
                <div className="input-wrap">
                  <Icon name="call" />
                  <input id="phone" name="phone" type="tel" className="input" placeholder="+1 (555) 000-0000" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
                </div>
              </div>

              {/* Password */}
              <div className="form-group">
                <label className="form-label" htmlFor="password">Password</label>
                <div className="input-wrap">
                  <Icon name="lock" />
                  <input id="password" name="password" type={showPassword ? 'text' : 'password'} className="input" placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" style={{ paddingRight: 44 }} />
                  <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label="Toggle password visibility" style={{ position: 'absolute', right: 14, background: 'none', border: 'none', color: 'var(--text-2)', display: 'flex' }}>
                    <Icon name={showPassword ? 'visibility_off' : 'visibility'} style={{ fontSize: 20 }} />
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="form-group">
                <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
                <div className="input-wrap">
                  <Icon name="lock" />
                  <input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} className="input" placeholder="Repeat your password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" style={{ paddingRight: 44 }} />
                  <button type="button" onClick={() => setShowConfirmPassword((s) => !s)} aria-label="Toggle password visibility" style={{ position: 'absolute', right: 14, background: 'none', border: 'none', color: 'var(--text-2)', display: 'flex' }}>
                    <Icon name={showConfirmPassword ? 'visibility_off' : 'visibility'} style={{ fontSize: 20 }} />
                  </button>
                </div>
              </div>

              {error && (
                <div style={{ color: 'var(--danger)', fontSize: '0.82rem', background: 'var(--error-container, #ffdad6)', padding: '10px 12px', borderRadius: 'var(--radius-sm)' }}>
                  {error}
                </div>
              )}
              <button
                type="submit"
                className="btn btn-primary"
                id="btn-register"
                style={{ marginTop: 4 }}
                disabled={loading}
              >
                {loading ? 'Creating account…' : 'Create Account'}
              </button>
            </form>
          </div>

          {/* Footer link */}
          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-2)' }}>
              Already have an account?{' '}
              <Link to="/login/client" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'underline' }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
