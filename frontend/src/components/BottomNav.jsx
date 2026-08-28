import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/auth'

const TruckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 5v4h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
)
const BoxIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
  </svg>
)
const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
)
const MessageIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>
)
const AdminIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
)

const CLIENT_TABS = [
  { to: '/dashboard', label: 'Home',      Icon: AdminIcon },
  { to: '/moves',     label: 'Moves',     Icon: TruckIcon },
  { to: '/inventory', label: 'Inventory', Icon: BoxIcon },
  { to: '/messages',  label: 'Messages',  Icon: MessageIcon },
  { to: '/account',   label: 'Account',   Icon: UserIcon },
]

const MOVER_TABS = [
  { to: '/dashboard',   label: 'Home',      Icon: AdminIcon },
  { to: '/mover/jobs',  label: 'Moves',     Icon: TruckIcon },
  { to: '/messages',    label: 'Messages',  Icon: MessageIcon },
]

const ADMIN_TABS = [
  { to: '/dashboard',   label: 'Home',      Icon: AdminIcon },
  { to: '/moves',       label: 'Moves',     Icon: TruckIcon },
  { to: '/admin',       label: 'Admin',     Icon: AdminIcon },
  { to: '/account',     label: 'Account',   Icon: UserIcon },
]

export default function BottomNav() {
  const { role } = useAuth()
  const tabs = role === 'admin' ? ADMIN_TABS : role === 'mover' ? MOVER_TABS : CLIENT_TABS

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {tabs.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `nav-item${isActive ? ' nav-item--active' : ''}`}>
          {({ isActive }) =>
            isActive ? (
              <>
                <span className="nav-pill"><Icon /><span style={{fontSize:'0.6rem',fontWeight:600}}>{label}</span></span>
                <span className="nav-label">{label}</span>
              </>
            ) : (
              <>
                <Icon />
                <span>{label}</span>
              </>
            )
          }
        </NavLink>
      ))}
    </nav>
  )
}
