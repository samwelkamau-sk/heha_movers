import { useState, useEffect } from 'react'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import Icon from '../components/Icon'
import api from '../api/client'

const BARS = [
  { d: 'Mon', book: 60, comp: 30 },
  { d: 'Tue', book: 75, comp: 40 },
  { d: 'Wed', book: 45, comp: 20 },
  { d: 'Thu', book: 90, comp: 50 },
  { d: 'Fri', book: 85, comp: 60 },
  { d: 'Sat', book: 50, comp: 35 },
  { d: 'Sun', book: 40, comp: 25 },
]

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null)
  const [activity, setActivity] = useState([])
  const [adminBookings, setAdminBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/analytics/overview').catch(() => ({ data: {} })),
      api.get('/analytics/activity').catch(() => ({ data: [] })),
      api.get('/analytics/bookings').catch(() => ({ data: [] })),
    ]).then(([ov, act, bookings]) => {
      setStats(ov.data)
      setActivity(act.data)
      setAdminBookings(bookings.data)
      setLoading(false)
    })
  }, [])

  const cards = stats && [
    { icon: 'book_online', label: 'Total Bookings', value: stats.total_bookings?.toLocaleString() ?? '—', trend: stats.bookings_trend_pct, up: (stats.bookings_trend_pct ?? 0) >= 0, tint: 'var(--primary-fixed-dim)' },
    { icon: 'payments', label: 'Revenue (30d)', value: `$${(stats.revenue_last_30 ?? 0).toLocaleString()}`, trend: stats.revenue_trend_pct, up: (stats.revenue_trend_pct ?? 0) >= 0, tint: 'var(--accent-soft)' },
    { icon: 'group_add', label: 'New Users (30d)', value: stats.new_users_last_30?.toLocaleString() ?? '—', trend: stats.new_users_trend_pct, up: (stats.new_users_trend_pct ?? 0) >= 0, tint: 'var(--tertiary-fixed)' },
  ]

  const statusClass = {
    completed: 'badge-success',
    confirmed: 'badge-info',
    in_progress: 'badge-warning',
    pending: 'badge-neutral',
    cancelled: 'badge-danger',
  }

  const formatMoney = (amount) => {
    if (amount == null) return '—'
    return `$${Number(amount).toLocaleString()}`
  }

  return (
    <div className="app-shell">
      <TopBar title="SmartMove" />
      <div className="page">
        <div className="page-inner">
          <div className="flex items-center justify-between" style={{ marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>Platform Analytics</h1>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-2)' }}>Overview of system performance and activity.</p>
            </div>
            <div className="flex items-center" style={{ gap: 8 }}>
              <button className="btn btn-outline btn-sm" style={{ gap: 8 }}>
                <Icon name="calendar_today" style={{ fontSize: 18 }} /> Last 30 Days
              </button>
              <button className="btn btn-primary btn-sm" style={{ gap: 8 }}>
                <Icon name="download" style={{ fontSize: 18 }} /> Export
              </button>
            </div>
          </div>

          {loading && <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>Loading analytics…</p>}

          {/* Stat cards */}
          {cards && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16, marginBottom: 16 }}>
              {cards.map((s) => (
                <div key={s.label} className="card" style={{ border: '1px solid var(--border-soft)' }}>
                  <div className="flex items-center justify-between" style={{ marginBottom: 16 }}>
                    <div className="stat-card__icon" style={{ background: s.tint, color: 'var(--primary)' }}>
                      <Icon name={s.icon} />
                    </div>
                    {s.trend != null && (
                      <span className="flex items-center" style={{ fontSize: '0.72rem', fontWeight: 600, color: s.up ? 'var(--success)' : 'var(--danger)', background: s.up ? 'rgba(16,185,129,0.12)' : 'rgba(186,26,26,0.1)', padding: '4px 8px', borderRadius: 9999, gap: 4 }}>
                        <Icon name={s.up ? 'trending_up' : 'trending_down'} style={{ fontSize: 14 }} /> {s.trend}%
                      </span>
                    )}
                  </div>
                  <div className="stat-card__label">{s.label}</div>
                  <div className="stat-card__value">{s.value}</div>
                </div>
              ))}
            </div>
          )}

          <div className="card" style={{ border: '1px solid var(--border-soft)', marginBottom: 16 }}>
            <div className="flex items-center justify-between" style={{ marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid var(--border-soft)', gap: 12 }}>
              <div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--primary)' }}>Booking Table</h2>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-2)', marginTop: 2 }}>Latest platform moves and assigned movers.</p>
              </div>
              <span className="badge badge-neutral">{adminBookings.length} rows</span>
            </div>

            <div style={{ overflowX: 'auto', margin: '0 -4px', padding: '0 4px' }}>
              <table style={{ width: '100%', minWidth: 720, borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                <thead>
                  <tr style={{ color: 'var(--text-2)', textAlign: 'left', borderBottom: '1px solid var(--border-soft)' }}>
                    <th style={{ padding: '0 10px 10px 0', fontWeight: 700 }}>Move</th>
                    <th style={{ padding: '0 10px 10px 0', fontWeight: 700 }}>Client</th>
                    <th style={{ padding: '0 10px 10px 0', fontWeight: 700 }}>Mover</th>
                    <th style={{ padding: '0 10px 10px 0', fontWeight: 700 }}>Date</th>
                    <th style={{ padding: '0 10px 10px 0', fontWeight: 700 }}>Status</th>
                    <th style={{ padding: '0 0 10px', fontWeight: 700, textAlign: 'right' }}>Quote</th>
                  </tr>
                </thead>
                <tbody>
                  {adminBookings.length === 0 && !loading && (
                    <tr>
                      <td colSpan="6" style={{ padding: '18px 0', color: 'var(--text-2)', textAlign: 'center' }}>
                        No bookings available for the admin table.
                      </td>
                    </tr>
                  )}
                  {adminBookings.map((booking) => (
                    <tr key={booking.id} style={{ borderBottom: '1px solid var(--border-soft)' }}>
                      <td style={{ padding: '12px 10px 12px 0', fontWeight: 700, color: 'var(--primary)' }}>{booking.reference}</td>
                      <td style={{ padding: '12px 10px 12px 0' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text)' }}>{booking.client_name}</div>
                        <div style={{ color: 'var(--text-3)', whiteSpace: 'nowrap' }}>{booking.client_email || `Client #${booking.client_id}`}</div>
                      </td>
                      <td style={{ padding: '12px 10px 12px 0', color: 'var(--text-2)' }}>{booking.mover_name}</td>
                      <td style={{ padding: '12px 10px 12px 0', color: 'var(--text-2)', whiteSpace: 'nowrap' }}>
                        {new Date(booking.moving_date).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '12px 10px 12px 0' }}>
                        <span className={`badge ${statusClass[booking.status] || 'badge-neutral'}`}>
                          {booking.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td style={{ padding: '12px 0', textAlign: 'right', fontWeight: 700, color: 'var(--text)' }}>
                        {formatMoney(booking.quote_total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Chart + activity */}
          <div style={{ display: 'grid', gap: 16 }}>
            <div className="card" style={{ border: '1px solid var(--border-soft)' }}>
              <div className="flex items-center justify-between" style={{ marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid var(--border-soft)' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--primary)' }}>Activity Overview</h2>
                <div className="flex items-center" style={{ gap: 12, fontSize: '0.72rem', fontWeight: 600 }}>
                  <span className="flex items-center" style={{ gap: 4 }}><span style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--primary)', display: 'inline-block' }} /> Bookings</span>
                  <span className="flex items-center" style={{ gap: 4 }}><span style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} /> Completions</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, height: 200 }}>
                {BARS.map((b) => (
                  <div key={b.d} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 4 }}>
                    <div style={{ width: '100%', background: 'var(--accent)', borderRadius: '4px 4px 0 0', height: `${b.comp}%`, opacity: 0.8 }} />
                    <div style={{ width: '100%', background: 'var(--primary)', borderRadius: '4px 4px 0 0', height: `${b.book}%` }} />
                    <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-2)', marginTop: 8, textTransform: 'uppercase' }}>{b.d}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card" style={{ border: '1px solid var(--border-soft)' }}>
              <div className="flex items-center justify-between" style={{ marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid var(--border-soft)' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--primary)' }}>Recent Activity</h2>
                <button style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer' }}>View All</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {activity.length === 0 && !loading && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>No recent activity.</p>
                )}
                {activity.map((a, i) => (
                  <div key={i} className="activity-item" style={{ padding: 0, borderBottom: i === activity.length - 1 ? 'none' : '1px solid var(--border-soft)' }}>
                    <div className="activity-icon" style={{ background: 'var(--primary-fixed-dim)', color: 'var(--primary)' }}>
                      <Icon name={a.icon} style={{ fontSize: 18 }} />
                    </div>
                    <div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text)' }}>{a.message}</p>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-2)' }}>
                        {new Date(a.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
