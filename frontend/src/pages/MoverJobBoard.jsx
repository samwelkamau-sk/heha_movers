import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import Icon from '../components/Icon'
import api from '../api/client'
import { useAuth } from '../context/auth'

const COLUMNS = [
  { id: 'pending', title: 'Pending', dot: 'var(--text-3)', statuses: ['pending', 'confirmed'] },
  { id: 'progress', title: 'In-Progress', dot: 'var(--accent)', statuses: ['in_progress'] },
  { id: 'completed', title: 'Completed', dot: 'var(--primary)', statuses: ['completed', 'cancelled'], faded: true },
]

export default function MoverJobBoard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [sharingLocation, setSharingLocation] = useState({})

  useEffect(() => {
    const moverId = user?.mover_id || 1
    api.get(`/movers/${moverId}/jobs`)
      .then((res) => setJobs(res.data))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false))
  }, [user?.mover_id])

  const byColumn = (col) => jobs.filter((j) => col.statuses.includes(j.status))

  const shareLocation = async (jobId) => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser')
      return
    }
    setSharingLocation((s) => ({ ...s, [jobId]: true }))
    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        })
      })
      const { latitude, longitude } = position.coords
      await api.patch(`/bookings/${jobId}/location`, {
        latitude,
        longitude,
      })
      alert('Location shared successfully')
    } catch (err) {
      alert('Unable to get location. Please enable GPS and try again.')
    } finally {
      setSharingLocation((s) => ({ ...s, [jobId]: false }))
    }
  }

  return (
    <div className="app-shell">
      <TopBar title="SmartMove" />
      <div className="page">
        <div className="page-inner">
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>Job Queue</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-2)', marginBottom: 20 }}>
            Manage and track active relocations across the fleet.
          </p>

          {loading && <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>Loading jobs…</p>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {COLUMNS.map((col) => {
              const colJobs = byColumn(col)
              return (
                <div key={col.id} className="card" style={{ border: '1px solid var(--border-soft)', padding: 0, opacity: col.faded ? 0.9 : 1 }}>
                  <div className="flex items-center justify-between" style={{ padding: 16, borderBottom: '1px solid var(--border-soft)' }}>
                    <h3 className="flex items-center" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)', gap: 8 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: col.dot }} />
                      {col.title}
                    </h3>
                    <span style={{ background: 'var(--surface-container)', padding: '4px 8px', borderRadius: 9999, fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-2)' }}>{colJobs.length}</span>
                  </div>

                  <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {colJobs.length === 0 && <p style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>No jobs.</p>}
                    {colJobs.map((job) => (
                      <div
                        key={job.id}
                        className="job-card"
                        style={{
                          margin: 0,
                          border: job.status === 'in_progress' ? '1px solid var(--accent)' : '1px solid var(--border-soft)',
                          boxShadow: job.status === 'in_progress' ? '0 10px 30px rgba(26,43,72,0.12)' : 'var(--shadow-sm)',
                          position: 'relative', overflow: 'hidden', padding: 16,
                          opacity: job.status === 'cancelled' ? 0.7 : 1,
                        }}
                      >
                        {job.status === 'in_progress' && <div style={{ position: 'absolute', top: 0, left: 0, height: 4, width: '45%', background: 'var(--accent)' }} />}
                        <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
                          <div>
                            <span style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-3)' }}>#{`MOV-${1000 + job.id}`}</span>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--primary)', marginTop: 4 }}>Move to {job.destination_address.split(',')[0]}</h4>
                          </div>
                          {job.status === 'completed' && <Icon name="check_circle" style={{ color: 'var(--primary)', fontSize: 22 }} />}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                          <div className="flex items-start" style={{ gap: 8, color: 'var(--text-2)' }}>
                            <Icon name="location_on" style={{ fontSize: 18, marginTop: 2 }} />
                            <span style={{ fontSize: '0.82rem' }}>{job.pickup_address}</span>
                          </div>
                          <div className="flex items-center" style={{ gap: 8, color: 'var(--text-2)' }}>
                            <Icon name="event" style={{ fontSize: 18 }} />
                            <span style={{ fontSize: '0.82rem' }}>{job.moving_date}</span>
                          </div>
                          {job.status === 'in_progress' && (
                            <div className="flex items-center" style={{ gap: 8, color: 'var(--text-2)' }}>
                              <Icon name="local_shipping" style={{ fontSize: 18 }} />
                              <span style={{ fontSize: '0.82rem' }}>In Transit <span style={{ color: 'var(--accent-dark)', fontWeight: 600 }}>ETA: 15 mins</span></span>
                            </div>
                          )}
                        </div>

                        {job.status === 'in_progress' && (
                          <>
                            <div style={{ width: '100%', background: 'var(--surface-container-high)', height: 4, borderRadius: 9999, marginBottom: 8, overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: '45%', background: 'var(--accent)', borderRadius: 9999 }} />
                            </div>
                            <p style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-2)', textAlign: 'right', marginBottom: 12 }}>45% Complete (Loading)</p>
                          </>
                        )}

                        <div className="flex items-center justify-between" style={{ paddingTop: 12, borderTop: '1px solid var(--border-soft)' }}>
                          <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--primary)' }}>
                            {job.status === 'completed' ? (job.status === 'cancelled' ? 'Cancelled' : 'Payment Received') : `$${job.quote_total?.toLocaleString() || '—'}`}
                          </span>
                          <div style={{ display: 'flex', gap: 8 }}>
                            {job.status === 'in_progress' && (
                              <button
                                onClick={() => shareLocation(job.id)}
                                disabled={sharingLocation[job.id]}
                                style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--accent-dark)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                              >
                                <Icon name="my_location" style={{ fontSize: 16 }} />
                                {sharingLocation[job.id] ? 'Updating…' : 'Share Location'}
                              </button>
                            )}
                            <button onClick={() => navigate(`/messages/${job.id}`)} style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--accent-dark)', background: 'none', border: 'none', cursor: 'pointer' }}>
                              Message client
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
