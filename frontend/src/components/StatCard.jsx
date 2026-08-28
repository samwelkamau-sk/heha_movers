const ICON_COLORS = {
  primary: { bg: '#EEF0FF', color: '#1B2B4B' },
  accent:  { bg: '#FEF3DC', color: '#D48C12' },
  success: { bg: '#DCFCE7', color: '#15803D' },
  info:    { bg: '#DBEAFE', color: '#1D4ED8' },
}

export default function StatCard({ icon, label, title, value, trend, change, isPositive, trendLabel, colorKey = 'primary' }) {
  const colors = ICON_COLORS[colorKey] || ICON_COLORS.primary
  const displayLabel = label || title
  const displayTrend = trend !== undefined ? trend : change
  const isUp = typeof displayTrend === 'number' ? displayTrend > 0 : isPositive === true || (typeof displayTrend === 'string' && displayTrend.startsWith('+'))
  const isDown = typeof displayTrend === 'number' ? displayTrend < 0 : isPositive === false || (typeof displayTrend === 'string' && displayTrend.startsWith('-'))

  return (
    <div className="card stat-card fade-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div
          className="stat-card__icon"
          style={{ background: colors.bg, color: colors.color }}
        >
          {icon}
        </div>
        {displayTrend != null && (
          <span className={`stat-card__trend ${isUp ? 'stat-card__trend--up' : isDown ? 'stat-card__trend--down' : ''}`}>
            {displayTrend}
          </span>
        )}
      </div>
      <div className="stat-card__label">{displayLabel}</div>
      <div className="stat-card__value">{value}</div>
      {trendLabel && <div className="text-xs text-3 mt-2">{trendLabel}</div>}
    </div>
  )
}

