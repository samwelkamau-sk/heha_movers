import { useAuth } from '../context/auth'
import Sidebar from './Sidebar'

const TruckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 5v4h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
)

export default function TopBar({ title }) {
  const { user } = useAuth()
  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() || 'SM'

  return (
    <>
      <Sidebar />
      <header className="topbar">
        <div className="topbar__logo">
          <div className="topbar__logo-icon">
            <TruckIcon />
          </div>
          <span>{title || 'SmartMove'}</span>
        </div>
        <div
          className="topbar__avatar"
          style={{
            background: 'var(--primary)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.75rem',
            fontWeight: 700,
          }}
        >
          {initials}
        </div>
      </header>
    </>
  )
}
