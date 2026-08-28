import { useState, useEffect } from 'react'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import Icon from '../components/Icon'
import api from '../api/client'
import { useAuth } from '../context/auth'

export default function ClientProfile() {
  const { user, setUser } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    avatar_url: '',
  })

  useEffect(() => {
    api.get('/auth/me')
      .then((res) => setForm({
        name: res.data.user.name || '',
        email: res.data.user.email || '',
        phone: res.data.user.phone || '',
        avatar_url: res.data.user.avatar_url || '',
      }))
      .catch(() => setError('Unable to load your profile.'))
      .finally(() => setLoading(false))
  }, [])

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setError('')
    setSuccess('')
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const res = await api.patch('/auth/me', form)
      setUser(res.data.user)
      setSuccess('Profile updated successfully.')
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const inputStyle = {
    width: '100%',
    border: '1px solid var(--border)',
    borderRadius: 8,
    padding: '10px 12px',
    fontSize: '0.9rem',
    background: 'var(--surface)',
    color: 'var(--text)',
  }

  const labelStyle = {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--text-2)',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  }

  if (loading) {
    return (
      <div className="app-shell">
        <TopBar title="Profile" />
        <main className="page">
          <div className="page-inner">
            <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>Loading profile…</p>
          </div>
        </main>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="app-shell">
      <TopBar title="Profile" />
      <main className="page">
        <div className="page-inner">
          <div style={{ maxWidth: 480, margin: '0 auto' }}>
            <div className="card" style={{ border: '1px solid var(--border-soft)', padding: 24, marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                <div className="mover-card__avatar" style={{ width: 72, height: 72, fontSize: '1.6rem', background: 'var(--primary-fixed-dim)', color: 'var(--primary)' }}>
                  {form.name?.slice(0, 2).toUpperCase() || 'U'}
                </div>
                <div>
                  <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>{form.name || 'Your Profile'}</h1>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-2)', background: 'var(--surface-container)', padding: '2px 10px', borderRadius: 9999, textTransform: 'capitalize' }}>
                    {user?.role || 'Client'}
                  </span>
                </div>
              </div>

              {error && <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: 12 }}>{error}</p>}
              {success && <p style={{ color: 'var(--accent-dark)', fontSize: '0.85rem', marginBottom: 12 }}>{success}</p>}

              <form onSubmit={saveProfile}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div>
                    <label style={labelStyle}>Full Name</label>
                    <input style={inputStyle} value={form.name} onChange={updateField('name')} placeholder="Your full name" />
                  </div>
                  <div>
                    <label style={labelStyle}>Email</label>
                    <input style={inputStyle} type="email" value={form.email} onChange={updateField('email')} placeholder="you@example.com" />
                  </div>
                  <div>
                    <label style={labelStyle}>Phone</label>
                    <input style={inputStyle} type="tel" value={form.phone} onChange={updateField('phone')} placeholder="+1 (555) 000-0000" />
                  </div>
                  <div>
                    <label style={labelStyle}>Avatar URL</label>
                    <input style={inputStyle} value={form.avatar_url} onChange={updateField('avatar_url')} placeholder="https://example.com/avatar.jpg" />
                    {form.avatar_url && (
                      <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img src={form.avatar_url} alt="Avatar preview" style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-soft)' }} onError={(e) => { e.target.style.display = 'none' }} />
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>Preview</span>
                      </div>
                    )}
                  </div>
                  <button type="submit" className="btn btn-accent" disabled={saving} style={{ marginTop: 8, justifyContent: 'center' }}>
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>

            <div className="card" style={{ border: '1px solid var(--border-soft)', padding: 20 }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 12 }}>Account Info</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-2)' }}>Role</span>
                  <span style={{ color: 'var(--text)', fontWeight: 600, textTransform: 'capitalize' }}>{user?.role || 'Client'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-2)' }}>User ID</span>
                  <span style={{ color: 'var(--text)', fontWeight: 600 }}>#{user?.id || '—'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
