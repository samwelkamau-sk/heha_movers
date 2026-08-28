import { useState, useEffect, useMemo, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import TopBar from '../components/TopBar'
import BottomNav from '../components/BottomNav'
import Icon from '../components/Icon'
import api from '../api/client'
import OpenStreetMap from '../components/OpenStreetMap'

const TEMPLATES = [
  { id: 'studio', icon: 'weekend', title: 'Studio Apartment', desc: 'Approx. 400-600 sq ft. Minimal furniture.', bedrooms: 1 },
  { id: '1br', icon: 'bed', title: '1 Bedroom', desc: 'Approx. 700-900 sq ft. Standard furnishing.', bedrooms: 1 },
  { id: '2br', icon: 'king_bed', title: '2 Bedrooms', desc: 'Approx. 1000-1200 sq ft. Includes appliances.', bedrooms: 2 },
  { id: '3br', icon: 'home_work', title: '3+ Bedrooms', desc: 'Full house relocation. High volume.', bedrooms: 3 },
]

export default function QuoteEstimator() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const preselectedMoverId = searchParams.get('mover_id') ? Number(searchParams.get('mover_id')) : null
  const [step, setStep] = useState(1)
  const [selected, setSelected] = useState(null)
  const [quote, setQuote] = useState(null)
  const [pickupAddress, setPickupAddress] = useState('123 Corporate Ave, New York')
  const [destinationAddress, setDestinationAddress] = useState('')
  const [movingDate, setMovingDate] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [pickupCoords, setPickupCoords] = useState(null)
  const [destinationCoords, setDestinationCoords] = useState(null)
  const [geocoding, setGeocoding] = useState(false)
  const [route, setRoute] = useState(null)
  const [routing, setRouting] = useState(false)

  useEffect(() => {
    if (!selected) return
    api.post('/movers/quote', {
      mover_id: preselectedMoverId || 1,
      bedrooms: selected.bedrooms,
      distance_km: 25,
      has_elevator: true,
    })
      .then((res) => setQuote(res.data))
      .catch(() => setQuote(null))
  }, [selected, preselectedMoverId])

  const fetchRoute = useCallback(async () => {
    if (!pickupCoords || !destinationCoords) {
      setRoute(null)
      return
    }
    setRouting(true)
    try {
      const res = await api.get('/maps/route', {
        params: {
          origin: `${pickupCoords.lat},${pickupCoords.lng}`,
          destination: `${destinationCoords.lat},${destinationCoords.lng}`,
        },
      })
      setRoute(res.data)
    } catch {
      setRoute(null)
    } finally {
      setRouting(false)
    }
  }, [pickupCoords, destinationCoords])

  useEffect(() => {
    fetchRoute()
  }, [fetchRoute])

  useEffect(() => {
    let cancelled = false
    setGeocoding(true)

    async function geocode(address, setter) {
      if (!address?.trim()) return
      try {
        const res = await api.get('/maps/geocode', { params: { address: address.trim() } })
        if (!cancelled) setter(res.data)
      } catch {
        if (!cancelled) setter(null)
      } finally {
        if (!cancelled) setGeocoding(false)
      }
    }

    geocode(pickupAddress, setPickupCoords)
    geocode(destinationAddress, setDestinationCoords)

    return () => { cancelled = true }
  }, [pickupAddress, destinationAddress])

  const mapCenter = useMemo(() => {
    if (pickupCoords) return [pickupCoords.lat, pickupCoords.lng]
    if (destinationCoords) return [destinationCoords.lat, destinationCoords.lng]
    return [40.7128, -74.006]
  }, [pickupCoords, destinationCoords])

  const mapMarkers = useMemo(() => {
    const markers = []
    if (pickupCoords) markers.push({ lat: pickupCoords.lat, lng: pickupCoords.lng, label: 'P', color: '#1E293B' })
    if (destinationCoords) markers.push({ lat: destinationCoords.lat, lng: destinationCoords.lng, label: 'D', color: '#D97706' })
    return markers
  }, [pickupCoords, destinationCoords])

  const routePolyline = useMemo(() => {
    if (route?.polyline && route.polyline.length > 1) {
      return route.polyline
    }
    if (pickupCoords && destinationCoords) {
      return [
        [pickupCoords.lat, pickupCoords.lng],
        [destinationCoords.lat, destinationCoords.lng],
      ]
    }
    return null
  }, [route, pickupCoords, destinationCoords])

  const priceLabel = step === 1
    ? 'TBD'
    : quote
      ? `$${quote.total_quote.toLocaleString()}`
      : '—'

  const routeDistanceLabel = route ? `${route.distance_km} km` : (quote?.distance_km ? `${quote.distance_km} km` : 'TBD')
  const routeDurationLabel = route ? `${route.duration_mins} mins` : 'TBD'

  const submitQuoteRequest = async () => {
    if (!selected) {
      setError('Select a home size before requesting the final quote.')
      return
    }
    if (!pickupAddress.trim() || !destinationAddress.trim() || !movingDate) {
      setStep(1)
      setError('Add pickup, drop-off, and moving date before sending this to movers.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const res = await api.post('/bookings/', {
        mover_id: preselectedMoverId || quote?.mover_id || 1,
        moving_date: movingDate,
        pickup_address: pickupAddress.trim(),
        destination_address: destinationAddress.trim(),
        quote_total: quote?.total_quote,
        distance_km: route?.distance_km || quote?.distance_km || 25,
        estimated_hours: quote?.estimated_hours,
        inventory_summary: selected.title,
        message: `New quote request for a ${selected.title}. Pickup: ${pickupAddress.trim()}. Drop-off: ${destinationAddress.trim()}. Estimated quote: ${priceLabel}.`,
      })
      navigate(`/messages/${res.data.booking.id}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to send quote request. Please sign in and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="app-shell quote-page">
      <TopBar title="SmartMove" />
      <div className="page quote-page__body">
        <div className="page-inner quote-page__inner">
          {/* Header */}
          <section className="quote-page__header">
          <h1>Request a Quote</h1>
          <p>
            Let's build your personalized moving plan. We'll start with the locations and get an idea of your inventory.
          </p>
          {error && <p style={{ color: 'var(--danger)', fontSize: '0.9rem', margin: '-8px 0 18px' }}>{error}</p>}

          {/* Progress */}
          <div style={{ width: '100%', background: 'var(--surface-container-highest)', borderRadius: 9999, height: 12, overflow: 'hidden' }}>
            <div
              style={{ height: '100%', background: 'var(--accent)', borderRadius: 9999, transition: 'width 500ms ease', width: step === 1 ? '50%' : '100%' }}
            />
          </div>
          <div className="flex items-center justify-between" style={{ marginTop: 8, padding: '0 4px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: step >= 1 ? 'var(--primary)' : 'var(--text-3)' }}>Locations</span>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: step >= 2 ? 'var(--primary)' : 'var(--text-3)' }}>Inventory</span>
          </div>
          </section>

          <div className="quote-page__layout">
          <div className="quote-page__wizard">

          {/* Step 1: Locations */}
          {step === 1 && (
            <div className="card quote-page__form-card">
              <h3 className="flex items-center" style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary)', marginBottom: 20, gap: 8 }}>
                <Icon name="local_shipping" fill style={{ color: 'var(--accent)', fontSize: 24 }} />
                Where are we moving?
              </h3>
              <div className="quote-page__location-fields">
                <div className="form-group">
                  <label className="form-label">Pickup Location</label>
                  <div className="input-wrap">
                    <Icon name="local_shipping" />
                    <input className="input" value={pickupAddress} onChange={(event) => setPickupAddress(event.target.value)} placeholder="Enter pickup address" />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Drop-off Location</label>
                  <div className="input-wrap">
                    <Icon name="home_work" />
                    <input className="input" value={destinationAddress} onChange={(event) => setDestinationAddress(event.target.value)} placeholder="Enter drop-off address" />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Moving Date</label>
                  <div className="input-wrap">
                    <Icon name="event" />
                    <input className="input" type="date" value={movingDate} onChange={(event) => setMovingDate(event.target.value)} />
                  </div>
                </div>
              </div>
              {/* Map */}
              <OpenStreetMap
                center={mapCenter}
                zoom={pickupCoords || destinationCoords ? 13 : 10}
                markers={mapMarkers}
                polyline={routePolyline}
                style={{ position: 'relative', border: '1px solid var(--border-soft)', minHeight: 280 }}
              />
            </div>
          )}

          {/* Step 2: Inventory */}
          {step === 2 && (
            <div className="card quote-page__form-card">
              <h3 className="flex items-center" style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary)', marginBottom: 4, gap: 8 }}>
                <Icon name="inventory_2" fill style={{ color: 'var(--accent)', fontSize: 24 }} />
                Select Home Size
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-2)', marginBottom: 20 }}>
                Choose the template that best matches your current living situation. This helps us estimate truck volume.
              </p>
              <div className="quote-page__templates">
                {TEMPLATES.map((t) => {
                  const active = selected?.id === t.id
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSelected(t)}
                      style={{
                        textAlign: 'left', border: `2px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                        borderRadius: 'var(--radius)', padding: 20, background: active ? 'var(--primary-fixed-dim)' : 'var(--surface)',
                        transition: 'all 200ms', display: 'flex', flexDirection: 'column', gap: 12,
                        boxShadow: active ? '0 0 0 1px var(--primary)' : 'none',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="mover-card__avatar" style={{ width: 44, height: 44, fontSize: '1.2rem' }}>
                          <Icon name={t.icon} />
                        </div>
                        <div style={{ width: 24, height: 24, borderRadius: '50%', border: `2px solid ${active ? 'var(--primary)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <div style={{ width: 12, height: 12, borderRadius: '50%', background: active ? 'var(--primary)' : 'transparent' }} />
                        </div>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--primary)' }}>{t.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>{t.desc}</div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          </div>

          {/* Summary */}
          <aside className="card quote-page__summary" style={{ border: '1px solid var(--border-soft)', background: 'rgba(255,255,255,0.9)' }}>
            <div style={{ borderBottom: '1px solid var(--border-soft)', paddingBottom: 16, marginBottom: 16 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-2)' }}>Estimated Quote</div>
              <div className="flex items-end" style={{ gap: 8 }}>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)' }}>{priceLabel}</span>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-2)', marginBottom: 4 }}>/ est. total</span>
              </div>
              <p className="flex items-center" style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-dark)', gap: 4, marginTop: 8 }}>
                <Icon name="info" style={{ fontSize: 16 }} /> Price adjusts based on inventory
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
              <div className="flex items-center justify-between">
                <span style={{ fontSize: '0.85rem', color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon name="local_shipping" style={{ fontSize: 18 }} /> Base Distance
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                  {routing ? 'Calculating…' : routeDistanceLabel}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ fontSize: '0.85rem', color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon name="schedule" style={{ fontSize: 18 }} /> Est. Duration
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                  {routing ? 'Calculating…' : routeDurationLabel}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ fontSize: '0.85rem', color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon name="inventory_2" style={{ fontSize: 18 }} /> Inventory Volume
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>{selected ? selected.title : 'Not Selected'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span style={{ fontSize: '0.85rem', color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon name="shield_lock" style={{ fontSize: 18 }} /> Insurance
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>Standard Included</span>
              </div>
            </div>
            <button
              className="btn btn-accent"
              onClick={() => (step === 1 ? setStep(2) : submitQuoteRequest())}
              disabled={submitting}
              style={{ gap: 8 }}
            >
              {step === 1 ? 'Continue to Inventory' : submitting ? 'Sending Request...' : 'Request Final Quote'}
              <Icon name={step === 1 ? 'arrow_forward' : 'check_circle'} style={{ fontSize: 18 }} />
            </button>
            {step === 2 && (
              <button className="btn btn-outline" style={{ marginTop: 12 }} onClick={() => setStep(1)}>
                Back to Locations
              </button>
            )}
          </aside>
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  )
}

const mapBtn = {
  width: 40, height: 40, borderRadius: '50%', background: 'var(--surface)', border: 'none',
  boxShadow: '0 10px 30px rgba(26,43,72,0.12)', color: 'var(--primary)', display: 'flex',
  alignItems: 'center', justifyContent: 'center',
}
