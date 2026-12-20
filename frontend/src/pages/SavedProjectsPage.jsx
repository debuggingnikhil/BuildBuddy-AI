import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import { Icon } from '../components/Icons.jsx'
import { ConfirmDeleteModal } from '../components/Modal.jsx'

export function SavedProjectsPage({ navigate, notify }) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [provider, setProvider] = useState('')
  const [complexity, setComplexity] = useState('')
  const [savedOnly, setSavedOnly] = useState(false)
  const [sort, setSort] = useState('updated')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.listProjects({
        q: search.trim(),
        provider: provider || undefined,
        complexity: complexity || undefined,
        savedOnly,
        sort,
      })
      setProjects(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [search, provider, complexity, savedOnly, sort])

  useEffect(() => {
    const timer = setTimeout(fetchProjects, 180)
    return () => clearTimeout(timer)
  }, [fetchProjects])

  const handleToggleSave = async (project) => {
    try {
      await api.toggleSaved(project.id, !project.saved)
      notify(project.saved ? 'Removed bookmark.' : 'Project saved to bookmarks!', 'success')
      fetchProjects()
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.deleteProject(deleteTarget.id)
      notify(`Deleted "${deleteTarget.title}".`, 'success')
      setDeleteTarget(null)
      fetchProjects()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setDeleting(false)
    }
  }

  const formatDate = (iso) => {
    if (!iso) return ''
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return ''
    }
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Saved Projects &amp; History</h1>
            <p>Browse, filter, bookmark, reopen, or delete every blueprint stored in your database.</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/generate')}>
            <Icon name="plus" size={16} />
            New Plan
          </button>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="filter-search">
            <Icon name="search" size={16} />
            <input
              type="text"
              className="input"
              placeholder="Search titles, prompts, or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 140 }}
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            aria-label="Filter by AI provider"
          >
            <option value="">All Providers</option>
            <option value="GEMINI">Gemini</option>
            <option value="CLAUDE">Claude</option>
          </select>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 150 }}
            value={complexity}
            onChange={(e) => setComplexity(e.target.value)}
            aria-label="Filter by complexity"
          >
            <option value="">All Complexities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="VERY_HIGH">Very High</option>
          </select>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 150 }}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort projects"
          >
            <option value="updated">Recently Updated</option>
            <option value="newest">Newest Created</option>
            <option value="oldest">Oldest Created</option>
            <option value="title">Title (A–Z)</option>
          </select>

          <button
            type="button"
            className={`btn btn-sm ${savedOnly ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSavedOnly((v) => !v)}
          >
            <Icon name={savedOnly ? 'bookmark-filled' : 'bookmark'} size={15} />
            Saved Only
          </button>
        </div>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: 20 }}>
            <Icon name="alert" size={18} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
            <span className="spinner" /> Loading projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Icon name="folder" size={26} />
            </div>
            <h3 style={{ marginBottom: 6 }}>No matching project plans found</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              {search || provider || complexity || savedOnly
                ? 'Try clearing your search or filter selections.'
                : 'Start by generating your first software blueprint in Planner Studio.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
              {(search || provider || complexity || savedOnly) && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSearch('')
                    setProvider('')
                    setComplexity('')
                    setSavedOnly(false)
                  }}
                >
                  Clear Filters
                </button>
              )}
              <button type="button" className="btn btn-primary" onClick={() => navigate('/generate')}>
                <Icon name="sparkles" size={16} />
                Generate New Plan
              </button>
            </div>
          </div>
        ) : (
          <div className="projects-grid">
            {projects.map((p) => (
              <article key={p.id} className="project-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    <span className={`badge badge-${p.provider.toLowerCase()}`}>{p.provider}</span>
                    <span className={`badge badge-${p.complexity.toLowerCase()}`}>
                      {p.complexity.replace('_', ' ')}
                    </span>
                    {p.generationMode === 'DEMO_PREVIEW' && (
                      <span className="badge badge-demo">DEMO</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{
                      width: 32,
                      height: 32,
                      color: p.saved ? 'var(--primary)' : undefined,
                      borderColor: p.saved ? 'var(--primary-border)' : undefined,
                    }}
                    title={p.saved ? 'Bookmarked (click to unsave)' : 'Save bookmark'}
                    onClick={() => handleToggleSave(p)}
                  >
                    <Icon name={p.saved ? 'bookmark-filled' : 'bookmark'} size={15} />
                  </button>
                </div>

                <h2
                  className="project-card-title"
                  onClick={() => navigate(`/projects/${p.id}`)}
                >
                  {p.title}
                </h2>

                <p className="project-card-desc">{p.overview}</p>

                {p.tags?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                    {p.tags.slice(0, 4).map((t) => (
                      <span key={t} className="tag-chip">#{t}</span>
                    ))}
                  </div>
                )}

                <div className="project-card-metrics">
                  <span>{p.featureCount} features</span>
                  <span>·</span>
                  <span>{p.tableCount} tables</span>
                  <span>·</span>
                  <span>{p.endpointCount} APIs</span>
                  <span>·</span>
                  <span>v{p.version}</span>
                </div>

                <div className="project-card-footer">
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {formatDate(p.updatedAt)}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 32, height: 32, color: 'var(--danger)' }}
                      title="Delete project"
                      onClick={() => setDeleteTarget(p)}
                    >
                      <Icon name="trash" size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => navigate(`/projects/${p.id}`)}
                    >
                      View Plan
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {deleteTarget && (
          <ConfirmDeleteModal
            title={deleteTarget.title}
            busy={deleting}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={handleConfirmDelete}
          />
        )}
      </div>
    </section>
  )
}
