import { NavLink, Link } from 'react-router-dom'
import { useAuth } from '../context/auth'
import Icon from './Icon'

const clientLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/quote', label: 'Quotes', icon: 'request_quote' },
  { to: '/moves', label: 'Moves', icon: 'local_shipping' },
  { to: '/inventory', label: 'Inventory', icon: 'inventory_2' },
  { to: '/marketplace', label: 'Marketplace', icon: 'storefront' },
  { to: '/messages', label: 'Messages', icon: 'forum' },
  { to: '/account', label: 'Account', icon: 'person' },
]

const moverLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/mover/jobs', label: 'Jobs', icon: 'assignment' },
  { to: '/messages', label: 'Messages', icon: 'forum' },
]

const adminLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/admin', label: 'Analytics', icon: 'monitoring' },
  { to: '/moves', label: 'Moves', icon: 'local_shipping' },
  { to: '/messages', label: 'Messages', icon: 'forum' },
  { to: '/account', label: 'Account', icon: 'person' },
]

export default function Sidebar() {
  const { role, user, logout } = useAuth()
  const links = role === 'admin' ? adminLinks : role === 'mover' ? moverLinks : clientLinks
  const initials = user?.name?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || 'SM'
  const avatarUrl = user?.avatar_url || null

  return (
    <aside className="sidebar" aria-label="Dashboard sidebar">
      <Link to="/dashboard" className="sidebar__brand" aria-label="SmartMove dashboard">
        <span><Icon name="local_shipping" fill /></span>
        <strong>SmartMove</strong>
      </Link>

      <nav className="sidebar__nav">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className={({ isActive }) => `sidebar__link${isActive ? ' sidebar__link--active' : ''}`}>
            <Icon name={link.icon} />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__user">
          <span style={{ backgroundImage: avatarUrl ? `url(${avatarUrl})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }}>
            {!avatarUrl && initials}
          </span>
          <div>
            <strong>{user?.name || 'SmartMove User'}</strong>
            <small>{role || 'client'}</small>
          </div>
        </div>
        <button type="button" onClick={logout} className="sidebar__logout">
          <Icon name="logout" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  )
}
