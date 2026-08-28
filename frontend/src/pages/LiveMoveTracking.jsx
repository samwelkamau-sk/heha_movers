import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import Icon from '../components/Icon'
import api from '../api/client'
import OpenStreetMap from '../components/OpenStreetMap'

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

export default function LiveMoveTracking() {
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [driverLocation, setDriverLocation] = useState(null)
  const [locating, setLocating] = useState(false)

  const [routeCoords, setRouteCoords] = useState(null)

  useEffect(() => {
    api.get('/bookings')
      .then((res) => {
        const bookings = res.data
        if (!bookings.length) return
        const active = bookings.find((b) => b.status === 'in_progress') || bookings[0]
        setBooking(active)
      })
      .catch(() => setBooking(null))
  }, [])

  useEffect(() => {
    if (!booking?.id) return

    let cancelled = false
    const fetchLocation = async () => {
      try {
        const res = await api.get(`/bookings/${booking.id}/location`)
        if (!cancelled) {
          setDriverLocation({
            latitude: res.data.latitude,
            longitude: res.data.longitude,
            updated_at: res.data.updated_at,
          })
        }
      } catch {
        if (!cancelled) setDriverLocation(null)
      }
    }

    fetchLocation()
    const interval = setInterval(fetchLocation, 5000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [booking?.id])

  useEffect(() => {
    if (!booking?.pickup_latitude || !booking?.destination_latitude) return
    setRouteCoords([
      [booking.pickup_latitude, booking.pickup_longitude],
      [booking.destination_latitude, booking.destination_longitude],
    ])
  }, [booking])

  const driverMarker = driverLocation?.latitude && driverLocation?.longitude
    ? [{ lat: driverLocation.latitude, lng: driverLocation.longitude, label: '🚛', color: '#D97706' }]
    : []

  const mapCenter = driverLocation?.latitude && driverLocation?.longitude
    ? [driverLocation.latitude, driverLocation.longitude]
    : booking?.pickup_latitude && booking?.destination_latitude
      ? [(booking.pickup_latitude + booking.destination_latitude) / 2, (booking.pickup_longitude + booking.destination_longitude) / 2]
      : [37.7749, -122.4194]

  const statusLabel = booking
    ? booking.status === 'in_progress' ? 'En Route' : booking.status
    : 'En Route'

  return (
    <div className="app-shell" style={{ position: 'relative' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 60 }}>
        <TopBar title="SmartMove" />
      </div>

      {/* Map canvas */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {booking ? (
          <OpenStreetMap
            center={mapCenter}
            zoom={13}
            markers={[
              ...(booking.pickup_latitude
                ? [{ lat: booking.pickup_latitude, lng: booking.pickup_longitude, label: 'P', color: '#1E293B' }]
                : []),
              ...(booking.destination_latitude
                ? [{ lat: booking.destination_latitude, lng: booking.destination_longitude, label: 'D', color: '#D97706' }]
                : []),
              ...driverMarker,
            ]}
            polyline={routeCoords}
            style={{ height: '100%', width: '100%', border: 'none' }}
          />
        ) : (
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #eef1f5 0%, #e3e7ec 100%)' }} />
        )}
      </div>

      {/* Bottom sheet */}
      <div className="track-sheet" style={{ border: '1px solid var(--border-soft)' }}>
        <div className="sheet-handle" />
        <div style={{ padding: 16, background: 'var(--surface)', display: 'flex', flexDirection: 'column', alignItems: 'center', borderBottom: '1px solid var(--border-soft)' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-2)' }}>Estimated Arrival</span>
          <div className="flex items-baseline" style={{ gap: 8 }}>
            <span style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary)' }}>12:45</span>
            <span style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary)' }}>PM</span>
          </div>
          <div style={{ width: '100%', background: 'var(--surface-container-highest)', height: 4, borderRadius: 9999, marginTop: 16, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: '75%', background: 'var(--accent)', borderRadius: 9999 }} />
          </div>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-2)', marginTop: 8 }}>
            {driverLocation ? `${Math.round(calculateDistance(driverLocation.latitude, driverLocation.longitude, booking?.destination_latitude, booking?.destination_longitude) || 0)} km away • Approx. 35 mins` : booking ? `${booking.distance_km ?? 15} km away • Approx. 35 mins` : '15 miles away • Approx. 35 mins'}
          </span>
        </div>

        <div className="flex items-center" style={{ gap: 12, padding: 16 }}>
          <div style={{ position: 'relative' }}>
            <div className="mover-card__avatar" style={{ width: 48, height: 48, fontSize: '1rem' }}>MJ</div>
            <div style={{ position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: '50%', background: driverLocation ? 'var(--accent)' : 'var(--text-3)', border: '2px solid var(--surface)' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>Marcus Johnson</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>Lead Driver • 4.9 ★ Rating</p>
            {driverLocation && (
              <p style={{ fontSize: '0.7rem', color: 'var(--text-3)', marginTop: 2 }}>
                Live location • Updated {new Date(driverLocation.updated_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
              </p>
            )}
          </div>
        </div>

        {booking && (
          <div style={{ padding: '0 16px 12px' }}>
            <div className="flex items-start" style={{ gap: 8, color: 'var(--text-2)', marginBottom: 6 }}>
              <Icon name="location_on" style={{ fontSize: 18, marginTop: 2 }} />
              <span style={{ fontSize: '0.82rem' }}>{booking.pickup_address}</span>
            </div>
            <div className="flex items-start" style={{ gap: 8, color: 'var(--text-2)' }}>
              <Icon name="flag" style={{ fontSize: 18, marginTop: 2 }} />
              <span style={{ fontSize: '0.82rem' }}>{booking.destination_address}</span>
            </div>
          </div>
        )}

        <div className="flex items-center" style={{ gap: 8, padding: '0 16px 16px' }}>
          <button className="btn btn-outline" onClick={() => booking && navigate(`/messages/${booking.id}`)} disabled={!booking} style={{ gap: 8 }}>
            <Icon name="chat_bubble" style={{ fontSize: 18 }} /> Message
          </button>
          <button className="btn btn-primary" style={{ gap: 8 }}>
            <Icon name="call" style={{ fontSize: 18 }} /> Call
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
