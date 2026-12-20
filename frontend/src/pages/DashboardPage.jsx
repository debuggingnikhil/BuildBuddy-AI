import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { Icon } from '../components/Icons.jsx'

export function DashboardPage({ navigate, providers, backendStatus, notify }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quickPrompt, setQuickPrompt] = useState('')

  const loadStats = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.getDashboardStats()
      setStats(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    api.getDashboardStats()
      .then((data) => {
        if (active) setStats(data)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleQuickStart = (e) => {
    e.preventDefault()
    if (!quickPrompt.trim()) {
      navigate('/generate')
      return
    }
    sessionStorage.setItem('buildbuddy_quick_prompt', quickPrompt.trim())
    navigate('/generate')
  }

  const toggleSave = async (project) => {
    try {
      await api.toggleSaved(project.id, !project.saved)
      notify(project.saved ? 'Removed from saved bookmarks.' : 'Saved to bookmarks!', 'success')
      loadStats()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const maxComplexity = Math.max(
    1,
    ...Object.values(stats?.complexityBreakdown || { LOW: 0, MEDIUM: 0, HIGH: 0, VERY_HIGH: 0 })
  )

  const complexityMeta = [
    { key: 'LOW', label: 'Low', color: 'var(--success)' },
    { key: 'MEDIUM', label: 'Medium', color: 'var(--accent-gemini)' },
    { key: 'HIGH', label: 'High', color: 'var(--warning)' },
    { key: 'VERY_HIGH', label: 'Very High', color: 'var(--danger)' },
  ]

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Project Dashboard</h1>
            <p>Track your blueprints, AI provider usage, and jump straight into planning.</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={loadStats}>
              <Icon name="refresh" size={16} />
              Refresh
            </button>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/generate')}>
              <Icon name="plus" size={16} />
              New Project Plan
            </button>
          </div>
        </div>

        {/* Quick Prompt Launcher */}
        <form className="quick-prompt-card" onSubmit={handleQuickStart}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Icon name="sparkles" size={18} />
            <h2 style={{ fontSize: '1.1rem' }}>Quick Idea Launchpad</h2>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <input
              type="text"
              className="input"
              style={{ flex: '1 1 320px', background: 'var(--bg-elevated)' }}
              placeholder="e.g., Build a campus event discovery and QR ticket check-in platform for universities..."
              value={quickPrompt}
              onChange={(e) => setQuickPrompt(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Plan This Idea
              <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </form>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: 20 }}>
            <Icon name="alert" size={18} />
            <div>
              <strong>Could not load dashboard metrics.</strong>
              <div style={{ fontSize: '0.86rem', marginTop: 4 }}>{error}</div>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div>
              <div className="stat-label">Total Plans</div>
              <div className="stat-value">{loading ? '—' : stats?.totalProjects ?? 0}</div>
            </div>
            <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
              <Icon name="layers" size={20} />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Saved Plans</div>
              <div className="stat-value">{loading ? '—' : stats?.savedProjects ?? 0}</div>
            </div>
            <div className="stat-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
              <Icon name="bookmark-filled" size={19} />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Gemini Plans</div>
              <div className="stat-value">{loading ? '—' : stats?.geminiProjects ?? 0}</div>
            </div>
            <div className="stat-icon" style={{ background: 'var(--accent-gemini-soft)', color: 'var(--accent-gemini)' }}>
              <Icon name="sparkles" size={20} />
            </div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Claude Plans</div>
              <div className="stat-value">{loading ? '—' : stats?.claudeProjects ?? 0}</div>
            </div>
            <div className="stat-icon" style={{ background: 'var(--accent-claude-soft)', color: 'var(--accent-claude)' }}>
              <Icon name="cpu" size={20} />
            </div>
          </div>
        </div>

        <div className="dashboard-layout">
          {/* Recent Projects */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ fontSize: '1.15rem' }}>Recent Projects</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/projects')}>
                View all <Icon name="arrow-right" size={14} />
              </button>
            </div>

            {loading ? (
              <div style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
                <span className="spinner" /> Loading recent blueprints...
              </div>
            ) : !stats?.recentProjects?.length ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <Icon name="folder" size={24} />
                </div>
                <h3 style={{ marginBottom: 6 }}>No projects yet</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
                  Generate your first software blueprint to populate your dashboard.
                </p>
                <button type="button" className="btn btn-primary" onClick={() => navigate('/generate')}>
                  <Icon name="sparkles" size={16} /> Generate First Plan
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {stats.recentProjects.map((p) => (
                  <div key={p.id} className="recent-item">
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                        <button
                          type="button"
                          onClick={() => navigate(`/projects/${p.id}`)}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            fontWeight: 700,
                            fontSize: '0.96rem',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          {p.title}
                        </button>
                        <span className={`badge badge-${p.provider.toLowerCase()}`}>{p.provider}</span>
                        {p.generationMode === 'DEMO_PREVIEW' && (
                          <span className="badge badge-demo">DEMO</span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {p.featureCount} features · {p.tableCount} tables · {p.endpointCount} endpoints ·{' '}
                        {p.estimatedTimeline || 'Timeline TBD'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      <button
                        type="button"
                        className="icon-btn"
                        title={p.saved ? 'Remove bookmark' : 'Save bookmark'}
                        onClick={() => toggleSave(p)}
                        style={{ color: p.saved ? 'var(--primary)' : undefined }}
                      >
                        <Icon name={p.saved ? 'bookmark-filled' : 'bookmark'} size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/projects/${p.id}`)}
                      >
                        Open
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right column: Complexity + AI Provider Status */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="card">
              <h2 style={{ fontSize: '1.1rem', marginBottom: 14 }}>Complexity Distribution</h2>
              <div className="complexity-bars">
                {complexityMeta.map(({ key, label, color }) => {
                  const count = stats?.complexityBreakdown?.[key] ?? 0
                  const pct = Math.round((count / maxComplexity) * 100)
                  return (
                    <div key={key} className="complexity-bar-row">
                      <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${pct}%`, background: color }} />
                      </div>
                      <span style={{ textAlign: 'right', fontWeight: 700 }}>{count}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1.1rem', marginBottom: 14 }}>System &amp; AI Providers</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="recent-item">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Spring Boot API</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {backendStatus.database ? `Database: ${backendStatus.database}` : 'Checking connection...'}
                    </div>
                  </div>
                  <span className={`badge ${backendStatus.up ? 'badge-live' : 'badge-demo'}`}>
                    {backendStatus.up ? 'ONLINE' : 'OFFLINE'}
                  </span>
                </div>

                {providers.map((prov) => (
                  <div key={prov.id} className="recent-item">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{prov.displayName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {prov.model}
                      </div>
                    </div>
                    <span className={`badge ${prov.configured ? 'badge-live' : 'badge-demo'}`}>
                      {prov.configured ? 'KEY SET' : 'NO KEY'}
                    </span>
                  </div>
                ))}
              </div>
              {providers.length > 0 && providers.every((p) => !p.configured) && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 12 }}>
                  Set <code>GEMINI_API_KEY</code> or <code>ANTHROPIC_API_KEY</code> in your environment
                  to enable live AI generation. Demo Preview Mode is always available in Planner Studio.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
