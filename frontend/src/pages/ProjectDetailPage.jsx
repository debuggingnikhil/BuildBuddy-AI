import { Fragment, useEffect, useState } from 'react'
import { api } from '../api.js'
import { Icon } from '../components/Icons.jsx'
import { ConfirmDeleteModal } from '../components/Modal.jsx'
import { EditPlanModal, RegenerateModal } from '../components/PlanModals.jsx'

const TABS = [
  { id: 'all', label: 'All Sections' },
  { id: 'overview', label: 'Overview & Goals' },
  { id: 'features', label: 'Reqs & Features' },
  { id: 'stack', label: 'Tech Stack' },
  { id: 'schema', label: 'Database Schema' },
  { id: 'apis', label: 'API Endpoints' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'roadmap', label: 'Roadmap & Complexity' },
]

export function ProjectDetailPage({ projectId, navigate, providers, notify }) {
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [expandedApiIdx, setExpandedApiIdx] = useState(0)

  const [showEdit, setShowEdit] = useState(false)
  const [showRegen, setShowRegen] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    api.getProject(projectId)
      .then((data) => {
        if (active) {
          setProject(data)
          setError('')
        }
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
  }, [projectId])

  const handleToggleSaved = async () => {
    try {
      const updated = await api.toggleSaved(project.id, !project.saved)
      setProject(updated)
      notify(updated.saved ? 'Saved to Saved Projects!' : 'Removed bookmark.', 'success')
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleSaveEdit = async (payload) => {
    setBusy(true)
    try {
      const updated = await api.updateProject(project.id, payload)
      setProject(updated)
      setShowEdit(false)
      notify(`Blueprint updated to v${updated.version}!`, 'success')
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleRegenerate = async (payload) => {
    setBusy(true)
    try {
      const updated = await api.regenerateProject(project.id, payload)
      setProject(updated)
      setShowRegen(false)
      notify(`Regenerated with ${updated.provider} (v${updated.version})!`, 'success')
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    setBusy(true)
    try {
      await api.deleteProject(project.id)
      notify('Project plan deleted.', 'success')
      navigate('/projects')
    } catch (err) {
      notify(err.message, 'error')
      setBusy(false)
    }
  }

  const handleExportMarkdown = async () => {
    try {
      const { markdown, filename } = await api.exportMarkdown(project.id)
      const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
      notify(`Downloaded ${filename}`, 'success')
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  const handleCopyMarkdown = async () => {
    try {
      const { markdown } = await api.exportMarkdown(project.id)
      await navigator.clipboard.writeText(markdown)
      notify('Copied full Markdown blueprint to clipboard!', 'success')
    } catch {
      notify('Could not copy to clipboard in this browser context.', 'error')
    }
  }

  const handleCloneProject = async () => {
    setBusy(true)
    try {
      const cloned = await api.saveProject({
        title: `${project.title} (Copy)`.slice(0, 180),
        originalPrompt: project.originalPrompt,
        provider: project.provider,
        generationMode: project.generationMode,
        modelName: project.modelName,
        targetAudience: project.targetAudience || '',
        preferredStack: project.preferredStack || '',
        tags: (project.tags || []).join(','),
        notes: project.notes || '',
        saved: true,
        plan: {
          ...project.plan,
          projectTitle: `${project.title} (Copy)`.slice(0, 180),
        },
      })
      notify(`Cloned blueprint as "${cloned.title}"!`, 'success')
      navigate(`/projects/${cloned.id}`)
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card" style={{ textAlign: 'center', padding: 56, color: 'var(--text-muted)' }}>
            <span className="spinner" /> Loading blueprint...
          </div>
        </div>
      </section>
    )
  }

  if (error || !project) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="empty-state">
            <div className="empty-state-icon">
              <Icon name="alert" size={24} />
            </div>
            <h2 style={{ marginBottom: 8 }}>Blueprint not found</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 18 }}>{error}</p>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/projects')}>
              Back to Saved Projects
            </button>
          </div>
        </div>
      </section>
    )
  }

  const plan = project.plan || {}
  const show = (tabId) => activeTab === 'all' || activeTab === tabId

  return (
    <section className="page-section">
      <div className="container">
        <div className="no-print" style={{ marginBottom: 14 }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/projects')}>
            <Icon name="arrow-left" size={15} />
            Back to Saved Projects
          </button>
        </div>

        {/* Hero Summary */}
        <div className="detail-hero">
          <div className="detail-badges">
            <span className={`badge badge-${project.provider.toLowerCase()}`}>{project.provider}</span>
            <span className={`badge ${project.generationMode === 'DEMO_PREVIEW' ? 'badge-demo' : 'badge-live'}`}>
              {project.generationMode === 'DEMO_PREVIEW' ? 'DEMO PREVIEW' : 'LIVE AI'}
            </span>
            <span className={`badge badge-${project.complexity.toLowerCase()}`}>
              {project.complexity.replace('_', ' ')} COMPLEXITY
            </span>
            {project.estimatedTimeline && (
              <span className="badge badge-neutral">{project.estimatedTimeline}</span>
            )}
            <span className="badge badge-primary">v{project.version}</span>
          </div>

          <h1 className="detail-title">{project.title}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem', maxWidth: 900 }}>
            <strong>Original prompt:</strong> {project.originalPrompt}
          </p>

          {(project.tags?.length > 0 || project.targetAudience || project.preferredStack) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14, alignItems: 'center', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
              {project.targetAudience && <span><strong>Audience:</strong> {project.targetAudience}</span>}
              {project.preferredStack && <span><strong>Stack hint:</strong> {project.preferredStack}</span>}
              {project.tags?.map((t) => (
                <span key={t} className="tag-chip">#{t}</span>
              ))}
            </div>
          )}

          <div className="detail-actions">
            <button
              type="button"
              className={`btn btn-sm ${project.saved ? 'btn-primary' : 'btn-secondary'}`}
              onClick={handleToggleSaved}
            >
              <Icon name={project.saved ? 'bookmark-filled' : 'bookmark'} size={15} />
              {project.saved ? 'Saved' : 'Save Plan'}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowEdit(true)}>
              <Icon name="edit" size={15} />
              Edit Plan
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowRegen(true)}>
              <Icon name="refresh" size={15} />
              Regenerate
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleCloneProject} disabled={busy}>
              <Icon name="layers" size={15} />
              Clone
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyMarkdown}>
              <Icon name="copy" size={15} />
              Copy MD
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportMarkdown}>
              <Icon name="download" size={15} />
              Export .md
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
              <Icon name="printer" size={15} />
              Print
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={() => setShowDelete(true)}
            >
              <Icon name="trash" size={15} />
              Delete
            </button>
          </div>
        </div>

        {project.generationMode === 'DEMO_PREVIEW' && (
          <div className="alert alert-warning no-print" style={{ marginBottom: 18 }}>
            <Icon name="info" size={18} />
            <div>
              <strong>This blueprint was generated in Demo Preview Mode</strong> (no external API call or cost).
              To generate a live AI version, set <code>GEMINI_API_KEY</code> or <code>ANTHROPIC_API_KEY</code> in your
              environment, restart the backend, and click <strong>Regenerate</strong>.
            </div>
          </div>
        )}

        {/* Section Tabs */}
        <div className="tabs-bar" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 1. Overview, Problem Statement, Objectives */}
        {show('overview') && (
          <>
            <div className="form-grid-2" style={{ marginBottom: 18 }}>
              <div className="section-card" style={{ marginBottom: 0 }}>
                <div className="section-card-title">
                  <span className="cap-icon"><Icon name="sparkles" size={16} /></span>
                  Project Overview
                </div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65 }}>{plan.overview}</p>
              </div>
              <div className="section-card" style={{ marginBottom: 0 }}>
                <div className="section-card-title">
                  <span className="cap-icon"><Icon name="alert" size={16} /></span>
                  Problem Statement
                </div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65 }}>{plan.problemStatement}</p>
              </div>
            </div>

            <div className="section-card">
              <div className="section-card-title">
                <span className="cap-icon"><Icon name="target" size={16} /></span>
                Project Objectives
              </div>
              <ul className="bullet-list">
                {(plan.objectives || []).map((obj, idx) => (
                  <li key={idx}>
                    <span className="bullet-dot" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {/* 2. Functional, Non-Functional, Core Features */}
        {show('features') && (
          <>
            <div className="section-card">
              <div className="section-card-title">
                <span className="cap-icon"><Icon name="layers" size={16} /></span>
                Core Features ({plan.coreFeatures?.length || 0})
              </div>
              <div className="features-grid">
                {(plan.coreFeatures || []).map((f, idx) => (
                  <div key={idx} className="feature-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: '0.96rem' }}>{f.name}</strong>
                      <span className={`badge priority-${(f.priority || 'SHOULD').toUpperCase()}`}>
                        {f.priority || 'SHOULD'}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{f.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-grid-2" style={{ marginBottom: 18 }}>
              <div className="section-card" style={{ marginBottom: 0 }}>
                <div className="section-card-title">
                  <span className="cap-icon"><Icon name="check" size={16} /></span>
                  Functional Requirements
                </div>
                <ul className="bullet-list">
                  {(plan.functionalRequirements || []).map((req, idx) => (
                    <li key={idx}>
                      <span className="bullet-dot" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="section-card" style={{ marginBottom: 0 }}>
                <div className="section-card-title">
                  <span className="cap-icon"><Icon name="shield" size={16} /></span>
                  Non-Functional Requirements
                </div>
                <ul className="bullet-list">
                  {(plan.nonFunctionalRequirements || []).map((nfr, idx) => (
                    <li key={idx}>
                      <span className="bullet-dot" />
                      <span>{nfr}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}

        {/* 3. Tech Stack */}
        {show('stack') && (
          <div className="section-card">
            <div className="section-card-title">
              <span className="cap-icon"><Icon name="cpu" size={16} /></span>
              Recommended Technology Stack
            </div>
            <div className="stack-grid">
              {[
                { label: 'Frontend', items: plan.techStack?.frontend },
                { label: 'Backend', items: plan.techStack?.backend },
                { label: 'Database', items: plan.techStack?.database },
                { label: 'AI & Integrations', items: plan.techStack?.aiAndIntegrations },
                { label: 'DevOps & Hosting', items: plan.techStack?.devopsAndHosting },
              ].map((group) =>
                group.items?.length ? (
                  <div key={group.label} className="stack-group">
                    <h4>{group.label}</h4>
                    <div className="pill-list">
                      {group.items.map((tech) => (
                        <span key={tech} className="pill-item">{tech}</span>
                      ))}
                    </div>
                  </div>
                ) : null
              )}
            </div>
            {plan.techStack?.justification && (
              <div className="alert alert-info" style={{ marginTop: 16 }}>
                <Icon name="info" size={17} />
                <div><strong>Stack rationale:</strong> {plan.techStack.justification}</div>
              </div>
            )}
          </div>
        )}

        {/* 4. Database Schema */}
        {show('schema') && (
          <div className="section-card">
            <div className="section-card-title">
              <span className="cap-icon"><Icon name="database" size={16} /></span>
              Database Schema ({plan.databaseSchema?.length || 0} tables)
            </div>
            <div className="schema-grid">
              {(plan.databaseSchema || []).map((table) => (
                <div key={table.name} className="schema-card">
                  <div className="schema-card-header">
                    <div className="schema-table-name">{table.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                      {table.description}
                    </div>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="schema-table">
                      <thead>
                        <tr>
                          <th>Column</th>
                          <th>Type</th>
                          <th>Constraints</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(table.columns || []).map((col) => (
                          <tr key={col.name}>
                            <td><code>{col.name}</code></td>
                            <td style={{ color: 'var(--primary)', fontWeight: 600 }}><code>{col.type}</code></td>
                            <td style={{ color: 'var(--text-muted)' }}>{col.constraints}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {table.relationships?.length > 0 && (
                    <div className="schema-rel">
                      <strong>Relations:</strong> {table.relationships.join(' · ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. API Endpoints */}
        {show('apis') && (
          <div className="section-card">
            <div className="section-card-title">
              <span className="cap-icon"><Icon name="code" size={16} /></span>
              REST API Endpoint Suggestions ({plan.apiEndpoints?.length || 0})
            </div>
            <div className="endpoint-list">
              {(plan.apiEndpoints || []).map((ep, idx) => {
                const open = expandedApiIdx === idx || activeTab === 'all'
                const method = (ep.method || 'GET').toUpperCase()
                return (
                  <div key={`${method}-${ep.path}-${idx}`} className="endpoint-card">
                    <button
                      type="button"
                      className="endpoint-row"
                      onClick={() => setExpandedApiIdx(expandedApiIdx === idx ? -1 : idx)}
                    >
                      <div className="endpoint-left">
                        <span className={`method-badge method-${method}`}>{method}</span>
                        <span className="endpoint-path">{ep.path}</span>
                        <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                          {ep.description}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        <span className={`badge ${ep.authRequired ? 'badge-primary' : 'badge-neutral'}`}>
                          {ep.authRequired ? 'AUTH' : 'PUBLIC'}
                        </span>
                        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} />
                      </div>
                    </button>
                    {open && (
                      <div className="endpoint-detail">
                        <div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase' }}>
                            Request Body
                          </div>
                          <div className="code-block">{ep.requestBody || 'None'}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase' }}>
                            Response Body
                          </div>
                          <div className="code-block">{ep.responseBody || '{}'}</div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* 6. System Architecture */}
        {show('architecture') && (
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
              <div className="section-card-title" style={{ marginBottom: 0 }}>
                <span className="cap-icon"><Icon name="globe" size={16} /></span>
                System Architecture
              </div>
              {plan.systemArchitecture?.pattern && (
                <span className="badge badge-primary">{plan.systemArchitecture.pattern}</span>
              )}
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.65 }}>
              {plan.systemArchitecture?.summary}
            </p>

            {plan.systemArchitecture?.components?.length > 0 && (
              <div className="arch-diagram" aria-label="Architecture component flow">
                {plan.systemArchitecture.components.map((comp, idx) => (
                  <Fragment key={comp.name}>
                    <div className="arch-node">
                      <strong style={{ fontSize: '0.92rem' }}>{comp.name}</strong>
                      <span className="arch-node-tech">{comp.technology}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{comp.role}</span>
                    </div>
                    {idx < plan.systemArchitecture.components.length - 1 && (
                      <div className="arch-arrow" aria-hidden="true">→</div>
                    )}
                  </Fragment>
                ))}
              </div>
            )}

            {plan.systemArchitecture?.dataFlow?.length > 0 && (
              <>
                <h4 style={{ fontSize: '0.92rem', marginBottom: 10 }}>Request &amp; Data Flow</h4>
                <ul className="bullet-list" style={{ marginBottom: 14 }}>
                  {plan.systemArchitecture.dataFlow.map((step, idx) => (
                    <li key={idx}>
                      <span className="badge badge-primary" style={{ minWidth: 24, justifyContent: 'center' }}>
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {plan.systemArchitecture?.deploymentStrategy && (
              <div className="alert alert-info">
                <Icon name="layers" size={17} />
                <div><strong>Deployment strategy:</strong> {plan.systemArchitecture.deploymentStrategy}</div>
              </div>
            )}
          </div>
        )}

        {/* 7. Roadmap & Complexity */}
        {show('roadmap') && (
          <>
            <div className="section-card">
              <div className="section-card-title">
                <span className="cap-icon"><Icon name="calendar" size={16} /></span>
                Development Roadmap
              </div>
              <div className="roadmap-timeline">
                {(plan.developmentRoadmap || []).map((phase, idx) => (
                  <div key={idx} className="roadmap-phase">
                    <div>
                      <div className="phase-badge">{phase.phase || `Phase ${idx + 1}`}</div>
                      <div className="phase-duration">{phase.duration}</div>
                    </div>
                    <div>
                      <h4 style={{ fontSize: '1.02rem', marginBottom: 10 }}>{phase.title}</h4>
                      <ul className="bullet-list">
                        {(phase.deliverables || []).map((d, dIdx) => (
                          <li key={dIdx} style={{ padding: '8px 11px', fontSize: '0.88rem' }}>
                            <Icon name="check" size={15} />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="section-card">
              <div className="section-card-title">
                <span className="cap-icon"><Icon name="info" size={16} /></span>
                Estimated Project Complexity
              </div>
              <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 16 }}>
                <div className="stack-group">
                  <h4>Complexity Level</h4>
                  <span className={`badge badge-${(plan.estimatedComplexity?.level || 'MEDIUM').toLowerCase()}`} style={{ fontSize: '0.88rem', padding: '6px 12px' }}>
                    {(plan.estimatedComplexity?.level || 'MEDIUM').replace('_', ' ')}
                  </span>
                </div>
                <div className="stack-group">
                  <h4>Estimated Duration</h4>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                    {plan.estimatedComplexity?.estimatedWeeks || project.estimatedTimeline}
                  </div>
                </div>
                <div className="stack-group">
                  <h4>Recommended Team</h4>
                  <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                    {plan.estimatedComplexity?.recommendedTeamSize || '1-3 developers'}
                  </div>
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 14, lineHeight: 1.6 }}>
                {plan.estimatedComplexity?.summary}
              </p>
              {plan.estimatedComplexity?.keyRisks?.length > 0 && (
                <>
                  <h4 style={{ fontSize: '0.9rem', marginBottom: 8 }}>Key Risks &amp; Mitigations</h4>
                  <ul className="bullet-list">
                    {plan.estimatedComplexity.keyRisks.map((risk, idx) => (
                      <li key={idx}>
                        <span style={{ color: 'var(--warning)', marginTop: 2 }}>
                          <Icon name="alert" size={15} />
                        </span>
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </>
        )}

        {project.notes && (
          <div className="section-card">
            <div className="section-card-title">
              <span className="cap-icon"><Icon name="edit" size={16} /></span>
              Engineering Notes
            </div>
            <p style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{project.notes}</p>
          </div>
        )}

        {showEdit && (
          <EditPlanModal
            project={project}
            busy={busy}
            onClose={() => setShowEdit(false)}
            onSave={handleSaveEdit}
          />
        )}

        {showRegen && (
          <RegenerateModal
            project={project}
            providers={providers}
            busy={busy}
            onClose={() => setShowRegen(false)}
            onRegenerate={handleRegenerate}
          />
        )}

        {showDelete && (
          <ConfirmDeleteModal
            title={project.title}
            busy={busy}
            onCancel={() => setShowDelete(false)}
            onConfirm={handleDelete}
          />
        )}
      </div>
    </section>
  )
}
