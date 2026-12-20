import { useCallback, useEffect, useState } from 'react'
import { api, getStoredToken, setStoredToken, setUnauthorizedHandler } from './api.js'
import { Navbar } from './components/Navbar.jsx'
import { ToastStack } from './components/Toast.jsx'
import { AuthPage } from './pages/AuthPage.jsx'
import { DashboardPage } from './pages/DashboardPage.jsx'
import { GeneratePage } from './pages/GeneratePage.jsx'
import { LandingPage } from './pages/LandingPage.jsx'
import { ProjectDetailPage } from './pages/ProjectDetailPage.jsx'
import { SavedProjectsPage } from './pages/SavedProjectsPage.jsx'

const CURRENT_YEAR = new Date().getFullYear()

function getInitialRoute() {
  const path = window.location.pathname
  if (!path || path === '/index.html') return '/'
  return path
}

function isProtectedRoute(path) {
  return path === '/dashboard' || path === '/generate' || path === '/projects' || /^\/projects\/\d+$/.test(path)
}

export default function App() {
  const [route, setRoute] = useState(getInitialRoute)
  const [theme, setTheme] = useState(() => localStorage.getItem('buildbuddy_theme') || 'light')
  const [backendStatus, setBackendStatus] = useState({ checking: true, up: false, detail: 'Checking...', database: '' })
  const [providers, setProviders] = useState([])
  const [toasts, setToasts] = useState([])
  const [user, setUser] = useState(null)
  const [authChecking, setAuthChecking] = useState(() => Boolean(getStoredToken()))
  const [pendingRedirect, setPendingRedirect] = useState('/dashboard')

  const notify = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const navigate = useCallback((nextPath) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath)
    }
    setRoute(nextPath)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleLogout = useCallback(
    (showToast = true) => {
      setStoredToken('')
      setUser(null)
      if (showToast) {
        notify('Signed out successfully.', 'info')
      }
      navigate('/')
    },
    [navigate, notify]
  )

  const handleAuthSuccess = useCallback((authResponse) => {
    setStoredToken(authResponse.token)
    setUser(authResponse.user)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setStoredToken('')
      setUser(null)
      setPendingRedirect(window.location.pathname)
      notify('Your session expired. Please sign in again.', 'info')
      navigate('/login')
    })
  }, [navigate, notify])

  useEffect(() => {
    const onPopState = () => setRoute(getInitialRoute())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('buildbuddy_theme', theme)
  }, [theme])

  useEffect(() => {
    let active = true
    const probe = async () => {
      try {
        const [health, providerList] = await Promise.all([api.health(), api.getProviders()])
        if (!active) return
        setBackendStatus({
          checking: false,
          up: health.status === 'UP',
          database: health.database || 'H2',
          detail: `${health.service} v${health.version} (${health.database})`,
        })
        setProviders(Array.isArray(providerList) ? providerList : [])
      } catch (err) {
        if (!active) return
        setBackendStatus({
          checking: false,
          up: false,
          database: '',
          detail: err.message,
        })
      }
    }
    probe()

    if (getStoredToken()) {
      api.me()
        .then((u) => {
          if (active) setUser(u)
        })
        .catch(() => {
          if (active) {
            setStoredToken('')
            setUser(null)
          }
        })
        .finally(() => {
          if (active) setAuthChecking(false)
        })
    }

    return () => {
      active = false
    }
  }, [])

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))

  const projectMatch = route.match(/^\/projects\/(\d+)$/)

  let pageContent
  if (route === '/login') {
    pageContent = (
      <AuthPage
        key="login"
        mode="login"
        navigate={navigate}
        onAuthSuccess={handleAuthSuccess}
        notify={notify}
        redirectAfterAuth={pendingRedirect}
      />
    )
  } else if (route === '/register') {
    pageContent = (
      <AuthPage
        key="register"
        mode="register"
        navigate={navigate}
        onAuthSuccess={handleAuthSuccess}
        notify={notify}
        redirectAfterAuth={pendingRedirect}
      />
    )
  } else if (isProtectedRoute(route)) {
    if (authChecking) {
      pageContent = (
        <section className="page-section">
          <div className="container">
            <div className="card" style={{ textAlign: 'center', padding: 56, color: 'var(--text-muted)' }}>
              <span className="spinner" /> Verifying your session...
            </div>
          </div>
        </section>
      )
    } else if (!user) {
      pageContent = (
        <AuthPage
          key="guard-login"
          mode="login"
          navigate={navigate}
          onAuthSuccess={handleAuthSuccess}
          notify={notify}
          redirectAfterAuth={route}
        />
      )
    } else if (projectMatch) {
      pageContent = (
        <ProjectDetailPage
          projectId={projectMatch[1]}
          navigate={navigate}
          providers={providers}
          notify={notify}
        />
      )
    } else if (route === '/dashboard') {
      pageContent = (
        <DashboardPage
          navigate={navigate}
          providers={providers}
          backendStatus={backendStatus}
          notify={notify}
        />
      )
    } else if (route === '/generate') {
      pageContent = (
        <GeneratePage
          navigate={navigate}
          providers={providers}
          notify={notify}
        />
      )
    } else {
      pageContent = (
        <SavedProjectsPage
          navigate={navigate}
          notify={notify}
        />
      )
    }
  } else {
    pageContent = <LandingPage navigate={navigate} providers={providers} />
  }

  return (
    <>
      <Navbar
        route={route}
        navigate={navigate}
        backendStatus={backendStatus}
        theme={theme}
        onToggleTheme={toggleTheme}
        user={user}
        onLogout={() => handleLogout(true)}
      />
      <main className="app-main">{pageContent}</main>
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand-block">
            <div className="footer-title-row">
              <strong style={{ color: 'var(--text)' }}>BuildBuddy AI</strong>
              <span className="footer-founder-badge">Founded &amp; Engineered by Nikhil</span>
            </div>
            <p className="footer-sub">
              React · Vite · Java Spring Boot · Spring Security (JWT) · JPA (H2 / MySQL) · Gemini &amp; Claude APIs
            </p>
          </div>
          <div className="footer-links-block">
            <div className="footer-links">
              <a
                href="https://github.com/debuggingnikhil/BuildBuddy-AI"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link"
              >
                Source Code
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://github.com/debuggingnikhil"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link"
              >
                GitHub @debuggingnikhil
              </a>
            </div>
            <div className="footer-copy">© {CURRENT_YEAR} Nikhil · Built for production &amp; engineering portfolios</div>
          </div>
        </div>
      </footer>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}
