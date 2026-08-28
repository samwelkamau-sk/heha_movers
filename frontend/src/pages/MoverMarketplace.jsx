import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import Icon from '../components/Icon'
import api from '../api/client'

const FILTERS = ['Local', 'Interstate', 'Storage']
const fmtRate = (m) => `${m.currency === 'KES' ? 'KES ' : '$'}${Math.round(m.base_hourly_rate)}/hr`

export default function MoverMarketplace() {
  const navigate = useNavigate()
  const [active, setActive] = useState('Local')
  const [movers, setMovers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/movers')
      .then((res) => setMovers(res.data))
      .catch(() => setMovers([]))
      .finally(() => setLoading(false))
  }, [])

  const [featured, ...rest] = movers

  return (
    <div className="app-shell">
      <TopBar title="SmartMove" />
      <div className="page">
        <div className="page-inner">
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>Find Verified Movers</h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-2)', marginBottom: 20 }}>
            Compare top-rated logistics partners for your relocation.
          </p>

          {/* Search */}
          <div className="input-wrap" style={{ marginBottom: 16 }}>
            <Icon name="search" />
            <input className="input" placeholder="Zip code, city, or company name..." />
          </div>

          {/* Filter chips */}
          <div className="flex items-center" style={{ gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setActive(f)}
                style={{
                  padding: '8px 16px', borderRadius: 9999, fontSize: '0.8rem', fontWeight: 600,
                  background: active === f ? 'var(--primary)' : 'var(--surface)',
                  color: active === f ? '#fff' : 'var(--text-2)',
                  border: `1px solid ${active === f ? 'var(--primary)' : 'var(--border)'}`,
                  display: 'flex', alignItems: 'center', gap: 6,
                }}
              >
                {active === f && <Icon name="check_circle" style={{ fontSize: 16 }} />}
                {f}
              </button>
            ))}
          </div>

          {loading && <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>Loading movers…</p>}
          {!loading && movers.length === 0 && (
            <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>No movers available right now.</p>
          )}

          {/* Featured mover */}
          {featured && (
            <div className="card" style={{ border: '1px solid var(--border-soft)', padding: 0, overflow: 'hidden', marginBottom: 16, display: 'flex', flexDirection: 'column' }}>
              <div style={{ height: 160, position: 'relative', background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-container) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="local_shipping" fill style={{ fontSize: 64, color: 'rgba(255,255,255,0.18)' }} />
                <div style={{ position: 'absolute', top: 16, left: 16, background: 'var(--accent)', color: 'var(--on-secondary-container, #684000)', padding: '4px 12px', borderRadius: 9999, fontSize: '0.72rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Icon name="verified" style={{ fontSize: 16 }} /> Top Rated Partner
                </div>
              </div>
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <div className="flex items-center justify-between" style={{ marginBottom: 8 }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary)' }}>{featured.company_name}</h2>
                    <div className="flex items-center" style={{ gap: 4, color: 'var(--primary)' }}>
                      <Icon name="star" fill style={{ fontSize: 18, color: 'var(--accent)' }} />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{featured.rating}</span>
                    </div>
                  </div>
                  <p className="flex items-center" style={{ fontSize: '0.82rem', color: 'var(--text-2)', gap: 4, marginBottom: 12 }}>
                    <Icon name="location_on" style={{ fontSize: 16 }} /> {featured.city}, {featured.state} • {featured.coverage_zones?.split(',')[0]}
                  </p>
                  <div style={{ borderTop: '1px solid var(--border-soft)', paddingTop: 12, marginTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-3)', display: 'block', marginBottom: 4 }}>Starting Rate</span>
                      <span style={{ fontSize: '1.1rem', color: 'var(--primary)', fontWeight: 600 }}>{fmtRate(featured)}</span>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-3)', display: 'block', marginBottom: 4 }}>Availability</span>
                      <span className="flex items-center" style={{ fontSize: '0.82rem', color: 'var(--primary)', gap: 6 }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} /> Next Week
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center" style={{ gap: 8 }}>
                  <button className="btn btn-accent" style={{ flex: 1, fontWeight: 700 }} onClick={() => navigate(`/quote?mover_id=${featured.id}`)}>Get Quote</button>
                  <button className="btn btn-outline" style={{ width: 'auto', padding: '14px 20px' }}>View Profile</button>
                </div>
              </div>
            </div>
          )}

          {/* Standard mover cards */}
          <div style={{ display: 'grid', gap: 16 }}>
            {rest.map((m) => (
              <div key={m.id} className="mover-card" style={{ flexDirection: 'column', border: '1px solid var(--border-soft)' }}>
                <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
                  <div className="mover-card__avatar" style={{ width: 48, height: 48 }}>
                    <Icon name={m.fleet_types?.[0]?.includes('Van') ? 'moving' : 'inventory_2'} />
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="flex items-center" style={{ gap: 4, color: 'var(--primary)' }}>
                      <Icon name="star" fill style={{ fontSize: 18, color: 'var(--accent)' }} />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{m.rating}</span>
                    </div>
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--primary)', background: 'var(--primary-fixed-dim)', padding: '2px 8px', borderRadius: 9999, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Icon name="check_circle" style={{ fontSize: 12 }} /> Verified
                    </span>
                  </div>
                </div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>{m.company_name}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 12 }}>
                  {m.coverage_zones?.split(',')[0] || 'Full-service relocation'} • {m.total_reviews} reviews
                </p>
                <div className="flex items-center justify-between" style={{ borderTop: '1px solid var(--border-soft)', paddingTop: 12, marginBottom: 12 }}>
                  <div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-3)', display: 'block' }}>Est. Rate</span>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--primary)' }}>{fmtRate(m)}</span>
                  </div>
                </div>
                 <button className="btn btn-primary" style={{ fontWeight: 700 }} onClick={() => navigate(`/quote?mover_id=${m.id}`)}>Get Quote</button>
              </div>
            ))}
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
