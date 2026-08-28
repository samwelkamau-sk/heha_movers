export default function MoverCard({ mover, onSelect, distanceKm }) {
  const initials = mover.company_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const stars = '★'.repeat(Math.round(mover.rating)) + '☆'.repeat(5 - Math.round(mover.rating))

  return (
    <div className="mover-card fade-up" onClick={() => onSelect?.(mover)} style={{ cursor: onSelect ? 'pointer' : 'default' }}>
      <div className="mover-card__avatar">{initials}</div>
      <div className="mover-card__body">
        <div className="flex justify-between items-center">
          <div className="mover-card__name">{mover.company_name}</div>
          <span className="stars">{stars}</span>
        </div>
        <div className="mover-card__meta">
          {mover.city}, {mover.state}
          {distanceKm != null && <> · {distanceKm.toFixed(1)} km away</>}
        </div>
        <div className="mover-card__meta" style={{ marginTop: 4 }}>
          ${mover.base_hourly_rate}/hr · {mover.total_reviews} reviews
        </div>
        <div className="mover-card__tags">
          {(mover.fleet_types || []).map(ft => (
            <span key={ft} className="mover-card__tag">{ft}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
