import { useState } from 'react'
import { api } from '../api.js'
import { Icon } from '../components/Icons.jsx'

export function AuthPage({ mode = 'login', navigate, onAuthSuccess, notify, redirectAfterAuth = '/dashboard' }) {
  const [authMode, setAuthMode] = useState(mode === 'register' ? 'register' : 'login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const switchMode = (next) => {
    setAuthMode(next)
    setError('')
    navigate(next === 'register' ? '/register' : '/login')
  }

  const fillDemo = () => {
    setAuthMode('login')
    setEmail('demo@buildbuddy.ai')
    setPassword('DemoPass123!')
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (authMode === 'register' && fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    setBusy(true)
    try {
      const result =
        authMode === 'register'
          ? await api.register({
              fullName: fullName.trim(),
              email: email.trim(),
              password,
            })
          : await api.login({
              email: email.trim(),
              password,
            })

      onAuthSuccess(result)
      notify(
        authMode === 'register'
          ? `Welcome to BuildBuddy AI, ${result.user.fullName}!`
          : `Signed in as ${result.user.fullName}.`,
        'success'
      )
      navigate(redirectAfterAuth || '/dashboard')
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="page-section">
      <div className="container auth-container">
        <div className="card auth-card">
          <div className="auth-header">
            <div className="brand-mark" style={{ margin: '0 auto 14px' }}>
              <Icon name="lock" size={20} />
            </div>
            <h1>{authMode === 'register' ? 'Create your account' : 'Welcome back'}</h1>
            <p>
              {authMode === 'register'
                ? 'Save, edit, and version your software blueprints securely with JWT authentication.'
                : 'Sign in to access your private BuildBuddy AI workspace and saved blueprints.'}
            </p>
          </div>

          <div className="auth-switcher" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'login'}
              className={`tab-btn ${authMode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'register'}
              className={`tab-btn ${authMode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {authMode === 'register' && (
              <div className="field">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  type="text"
                  className="input"
                  placeholder="Alex Developer"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">Email Address</label>
              <input
                id="auth-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                className="input"
                placeholder={authMode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                required
                minLength={8}
              />
            </div>

            {error && (
              <div className="alert alert-danger">
                <Icon name="alert" size={16} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg" disabled={busy} style={{ width: '100%' }}>
              {busy ? (
                <>
                  <span className="spinner" />
                  {authMode === 'register' ? 'Creating account...' : 'Signing in...'}
                </>
              ) : authMode === 'register' ? (
                'Create Account'
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="auth-demo-box">
            <div>
              <strong>Portfolio Demo Account</strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                <code>demo@buildbuddy.ai</code> / <code>DemoPass123!</code>
              </div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={fillDemo}>
              Use Demo
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
