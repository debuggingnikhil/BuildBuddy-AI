import { useState } from 'react'
import { Icon } from './Icons.jsx'

export function Navbar({ route, navigate, backendStatus, theme, onToggleTheme, user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/generate', label: 'Planner Studio', icon: 'sparkles' },
    { path: '/projects', label: 'Saved Projects', icon: 'folder' },
  ]

  const go = (path) => {
    setMenuOpen(false)
    navigate(path)
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button type="button" className="brand" onClick={() => go('/')}>
          <span className="brand-mark">
            <Icon name="layers" size={20} />
          </span>
          <span className="brand-text">
            BuildBuddy <span>AI</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          {navItems.map((item) => {
            const active =
              route === item.path ||
              (item.path === '/projects' && route.startsWith('/projects/'))
            return (
              <button
                key={item.path}
                type="button"
                className={`nav-link ${active ? 'active' : ''}`}
                onClick={() => go(item.path)}
              >
                <Icon name={item.icon} size={16} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="nav-actions">
          <div className="status-pill" title={backendStatus.detail}>
            <span className={`status-dot ${backendStatus.up ? 'up' : 'down'}`} />
            {backendStatus.checking
              ? 'Connecting...'
              : backendStatus.up
                ? 'API Online'
                : 'API Offline'}
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
          </button>

          {user ? (
            <div className="user-menu desktop-cta">
              <span className="user-chip" title={user.email}>
                <span className="user-avatar">{(user.fullName || user.email || 'U').charAt(0).toUpperCase()}</span>
                <span className="user-name">{user.fullName}</span>
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={onLogout}>
                Sign Out
              </button>
            </div>
          ) : (
            <div className="user-menu desktop-cta">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('/login')}>
                Sign In
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => go('/register')}>
                Get Started
              </button>
            </div>
          )}

          <button
            type="button"
            className="icon-btn mobile-toggle"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
          >
            <Icon name={menuOpen ? 'x' : 'menu'} size={19} />
          </button>
        </div>
      </div>

      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        <button type="button" className={`nav-link ${route === '/' ? 'active' : ''}`} onClick={() => go('/')}>
          <Icon name="layers" size={16} /> Home
        </button>
        {navItems.map((item) => (
          <button
            key={item.path}
            type="button"
            className={`nav-link ${route === item.path ? 'active' : ''}`}
            onClick={() => go(item.path)}
          >
            <Icon name={item.icon} size={16} />
            {item.label}
          </button>
        ))}
        {user ? (
          <>
            <div style={{ padding: '8px 14px', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Signed in as <strong style={{ color: 'var(--text)' }}>{user.fullName}</strong> ({user.email})
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ marginTop: 4 }}
              onClick={() => {
                setMenuOpen(false)
                onLogout()
              }}
            >
              Sign Out
            </button>
          </>
        ) : (
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => go('/login')}>
              Sign In
            </button>
            <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={() => go('/register')}>
              Get Started
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
