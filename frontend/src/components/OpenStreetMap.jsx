import { useEffect, useRef } from 'react'
import L from 'leaflet'

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

export default function OpenStreetMap({
  center = [37.7749, -122.4194],
  zoom = 13,
  markers = [],
  polyline = null,
  style = { height: 320, width: '100%', borderRadius: 12, border: '1px solid var(--border-soft)' },
  onClick,
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: false,
      attributionControl: true,
    })

    L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map)
    L.control.zoom({ position: 'topright' }).addTo(map)

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        map.removeLayer(layer)
      }
    })

    markers.forEach(({ lat, lng, label, color = '#D97706' }) => {
      const icon = L.divIcon({
        className: '',
        html: `<div style="
          width: 28px; height: 28px; border-radius: 50%;
          background: ${color}; border: 3px solid #fff;
          box-shadow: 0 2px 8px rgba(0,0,0,0.25);
          display: flex; align-items: center; justify-content: center;
          color: #fff; font-size: 11px; font-weight: 700;
        ">${label || ''}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      })
      L.marker([lat, lng], { icon }).addTo(map)
    })

    if (polyline && polyline.length > 1) {
      L.polyline(polyline, {
        color: '#D97706',
        weight: 5,
        opacity: 0.85,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map)
    }
  }, [markers, polyline])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !center) return
    map.setView(center, zoom)
  }, [center, zoom])

  return (
    <div
      ref={containerRef}
      style={style}
      onClick={onClick}
    />
  )
}
