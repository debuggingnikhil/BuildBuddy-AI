import { useState } from 'react'
import { Icon } from './Icons.jsx'
import { Modal } from './Modal.jsx'

const EDITOR_TABS = [
  { id: 'basics', label: 'Basics' },
  { id: 'features', label: 'Goals & Features' },
  { id: 'stack', label: 'Stack & Arch' },
  { id: 'schema', label: 'DB Schema' },
  { id: 'apis', label: 'API Endpoints' },
  { id: 'roadmap', label: 'Roadmap & Risk' },
]

export function EditPlanModal({ project, onClose, onSave, busy }) {
  const plan = project.plan || {}
  const [tab, setTab] = useState('basics')

  // Basics
  const [title, setTitle] = useState(project.title || '')
  const [originalPrompt, setOriginalPrompt] = useState(project.originalPrompt || '')
  const [targetAudience, setTargetAudience] = useState(project.targetAudience || '')
  const [preferredStack, setPreferredStack] = useState(project.preferredStack || '')
  const [tags, setTags] = useState((project.tags || []).join(', '))
  const [notes, setNotes] = useState(project.notes || '')
  const [overview, setOverview] = useState(plan.overview || '')
  const [problemStatement, setProblemStatement] = useState(plan.problemStatement || '')

  // Goals, Reqs, Features
  const [objectivesText, setObjectivesText] = useState((plan.objectives || []).join('\n'))
  const [frText, setFrText] = useState((plan.functionalRequirements || []).join('\n'))
  const [nfrText, setNfrText] = useState((plan.nonFunctionalRequirements || []).join('\n'))
  const [coreFeatures, setCoreFeatures] = useState(() =>
    (plan.coreFeatures || []).map((f) => ({
      name: f.name || '',
      description: f.description || '',
      priority: f.priority || 'SHOULD',
    }))
  )

  // Stack & Architecture
  const [frontendStack, setFrontendStack] = useState((plan.techStack?.frontend || []).join(', '))
  const [backendStack, setBackendStack] = useState((plan.techStack?.backend || []).join(', '))
  const [dbStack, setDbStack] = useState((plan.techStack?.database || []).join(', '))
  const [aiStack, setAiStack] = useState((plan.techStack?.aiAndIntegrations || []).join(', '))
  const [devopsStack, setDevopsStack] = useState((plan.techStack?.devopsAndHosting || []).join(', '))
  const [stackJustification, setStackJustification] = useState(plan.techStack?.justification || '')
  const [archPattern, setArchPattern] = useState(plan.systemArchitecture?.pattern || '')
  const [archSummary, setArchSummary] = useState(plan.systemArchitecture?.summary || '')
  const [deploymentStrategy, setDeploymentStrategy] = useState(plan.systemArchitecture?.deploymentStrategy || '')
  const [dataFlowText, setDataFlowText] = useState((plan.systemArchitecture?.dataFlow || []).join('\n'))
  const [archComponents, setArchComponents] = useState(() =>
    (plan.systemArchitecture?.components || []).map((c) => ({
      name: c.name || '',
      role: c.role || '',
      technology: c.technology || '',
    }))
  )

  // Database Schema
  const [schemaTables, setSchemaTables] = useState(() =>
    (plan.databaseSchema || []).map((t) => ({
      name: t.name || '',
      description: t.description || '',
      columns: (t.columns || []).map((c) => ({
        name: c.name || '',
        type: c.type || 'VARCHAR(255)',
        constraints: c.constraints || '',
      })),
      relationshipsText: (t.relationships || []).join('\n'),
    }))
  )

  // API Endpoints
  const [apiEndpoints, setApiEndpoints] = useState(() =>
    (plan.apiEndpoints || []).map((e) => ({
      method: (e.method || 'GET').toUpperCase(),
      path: e.path || '/api/v1/resource',
      description: e.description || '',
      requestBody: e.requestBody || 'None',
      responseBody: e.responseBody || '{}',
      authRequired: Boolean(e.authRequired),
    }))
  )

  // Roadmap & Complexity
  const [roadmapPhases, setRoadmapPhases] = useState(() =>
    (plan.developmentRoadmap || []).map((r) => ({
      phase: r.phase || '',
      title: r.title || '',
      duration: r.duration || '',
      deliverablesText: (r.deliverables || []).join('\n'),
    }))
  )
  const [complexityLevel, setComplexityLevel] = useState(plan.estimatedComplexity?.level || 'MEDIUM')
  const [estimatedWeeks, setEstimatedWeeks] = useState(plan.estimatedComplexity?.estimatedWeeks || '')
  const [teamSize, setTeamSize] = useState(plan.estimatedComplexity?.recommendedTeamSize || '')
  const [complexitySummary, setComplexitySummary] = useState(plan.estimatedComplexity?.summary || '')
  const [risksText, setRisksText] = useState((plan.estimatedComplexity?.keyRisks || []).join('\n'))

  const splitLines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean)
  const splitCsv = (s) => s.split(',').map((l) => l.trim()).filter(Boolean)

  // Feature helpers
  const updateFeature = (idx, field, value) =>
    setCoreFeatures((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)))
  const removeFeature = (idx) =>
    setCoreFeatures((prev) => prev.filter((_, i) => i !== idx))
  const addFeature = () =>
    setCoreFeatures((prev) => [...prev, { name: '', description: '', priority: 'SHOULD' }])

  // Component helpers
  const updateComponent = (idx, field, value) =>
    setArchComponents((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)))
  const removeComponent = (idx) =>
    setArchComponents((prev) => prev.filter((_, i) => i !== idx))
  const addComponent = () =>
    setArchComponents((prev) => [...prev, { name: '', role: '', technology: '' }])

  // Table helpers
  const updateTable = (idx, field, value) =>
    setSchemaTables((prev) => prev.map((t, i) => (i === idx ? { ...t, [field]: value } : t)))
  const removeTable = (idx) =>
    setSchemaTables((prev) => prev.filter((_, i) => i !== idx))
  const addTable = () =>
    setSchemaTables((prev) => [
      ...prev,
      {
        name: 'new_table',
        description: '',
        columns: [{ name: 'id', type: 'BIGINT', constraints: 'PRIMARY KEY, AUTO_INCREMENT' }],
        relationshipsText: '',
      },
    ])
  const updateColumn = (tIdx, cIdx, field, value) =>
    setSchemaTables((prev) =>
      prev.map((t, i) =>
        i === tIdx
          ? {
              ...t,
              columns: t.columns.map((c, j) => (j === cIdx ? { ...c, [field]: value } : c)),
            }
          : t
      )
    )
  const addColumn = (tIdx) =>
    setSchemaTables((prev) =>
      prev.map((t, i) =>
        i === tIdx
          ? { ...t, columns: [...t.columns, { name: '', type: 'VARCHAR(120)', constraints: '' }] }
          : t
      )
    )
  const removeColumn = (tIdx, cIdx) =>
    setSchemaTables((prev) =>
      prev.map((t, i) =>
        i === tIdx ? { ...t, columns: t.columns.filter((_, j) => j !== cIdx) } : t
      )
    )

  // Endpoint helpers
  const updateEndpoint = (idx, field, value) =>
    setApiEndpoints((prev) => prev.map((e, i) => (i === idx ? { ...e, [field]: value } : e)))
  const removeEndpoint = (idx) =>
    setApiEndpoints((prev) => prev.filter((_, i) => i !== idx))
  const addEndpoint = () =>
    setApiEndpoints((prev) => [
      ...prev,
      {
        method: 'GET',
        path: '/api/v1/resource',
        description: '',
        requestBody: 'None',
        responseBody: '{}',
        authRequired: true,
      },
    ])

  // Roadmap helpers
  const updatePhase = (idx, field, value) =>
    setRoadmapPhases((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r)))
  const removePhase = (idx) =>
    setRoadmapPhases((prev) => prev.filter((_, i) => i !== idx))
  const addPhase = () =>
    setRoadmapPhases((prev) => [
      ...prev,
      { phase: `Phase ${prev.length + 1}`, title: '', duration: '', deliverablesText: '' },
    ])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) {
      setTab('basics')
      return
    }

    const updatedPlan = {
      ...plan,
      projectTitle: title.trim(),
      overview: overview.trim(),
      problemStatement: problemStatement.trim(),
      objectives: splitLines(objectivesText),
      functionalRequirements: splitLines(frText),
      nonFunctionalRequirements: splitLines(nfrText),
      coreFeatures: coreFeatures
        .filter((f) => f.name.trim())
        .map((f) => ({
          name: f.name.trim(),
          description: f.description.trim(),
          priority: f.priority,
        })),
      techStack: {
        frontend: splitCsv(frontendStack),
        backend: splitCsv(backendStack),
        database: splitCsv(dbStack),
        aiAndIntegrations: splitCsv(aiStack),
        devopsAndHosting: splitCsv(devopsStack),
        justification: stackJustification.trim(),
      },
      databaseSchema: schemaTables
        .filter((t) => t.name.trim())
        .map((t) => ({
          name: t.name.trim(),
          description: t.description.trim(),
          columns: t.columns
            .filter((c) => c.name.trim())
            .map((c) => ({
              name: c.name.trim(),
              type: c.type.trim() || 'VARCHAR(255)',
              constraints: c.constraints.trim(),
            })),
          relationships: splitLines(t.relationshipsText),
        })),
      apiEndpoints: apiEndpoints
        .filter((ep) => ep.path.trim())
        .map((ep) => ({
          method: ep.method,
          path: ep.path.trim(),
          description: ep.description.trim(),
          requestBody: ep.requestBody.trim() || 'None',
          responseBody: ep.responseBody.trim() || '{}',
          authRequired: ep.authRequired,
        })),
      systemArchitecture: {
        pattern: archPattern.trim(),
        summary: archSummary.trim(),
        deploymentStrategy: deploymentStrategy.trim(),
        dataFlow: splitLines(dataFlowText),
        components: archComponents
          .filter((c) => c.name.trim())
          .map((c) => ({
            name: c.name.trim(),
            role: c.role.trim(),
            technology: c.technology.trim(),
          })),
      },
      developmentRoadmap: roadmapPhases
        .filter((r) => r.title.trim() || r.phase.trim())
        .map((r, i) => ({
          phase: r.phase.trim() || `Phase ${i + 1}`,
          title: r.title.trim(),
          duration: r.duration.trim(),
          deliverables: splitLines(r.deliverablesText),
        })),
      estimatedComplexity: {
        level: complexityLevel,
        estimatedWeeks: estimatedWeeks.trim(),
        recommendedTeamSize: teamSize.trim(),
        summary: complexitySummary.trim(),
        keyRisks: splitLines(risksText),
      },
      suggestedTags: splitCsv(tags),
    }

    onSave({
      title: title.trim(),
      originalPrompt: originalPrompt.trim(),
      targetAudience: targetAudience.trim(),
      preferredStack: preferredStack.trim(),
      tags: tags.trim(),
      notes: notes.trim(),
      saved: project.saved,
      plan: updatedPlan,
    })
  }

  return (
    <Modal
      title="Edit Project Blueprint"
      onClose={onClose}
      wide
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" form="edit-plan-form" className="btn btn-primary" disabled={busy}>
            {busy ? <span className="spinner" /> : <Icon name="check" size={16} />}
            Save Changes (v{project.version + 1})
          </button>
        </>
      }
    >
      <div className="editor-tabs" role="tablist" aria-label="Blueprint editor sections">
        {EDITOR_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`tab-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form id="edit-plan-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {tab === 'basics' && (
          <>
            <div className="form-grid-2">
              <div className="field">
                <label>Project Title *</label>
                <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="field">
                <label>Tags (comma-separated)</label>
                <input className="input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="saas, spring-boot, react" />
              </div>
            </div>

            <div className="field">
              <label>Original Prompt</label>
              <textarea className="textarea" style={{ minHeight: 80 }} value={originalPrompt} onChange={(e) => setOriginalPrompt(e.target.value)} />
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Target Audience</label>
                <input className="input" value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} />
              </div>
              <div className="field">
                <label>Preferred Stack</label>
                <input className="input" value={preferredStack} onChange={(e) => setPreferredStack(e.target.value)} />
              </div>
            </div>

            <div className="field">
              <label>Project Overview</label>
              <textarea className="textarea" style={{ minHeight: 90 }} value={overview} onChange={(e) => setOverview(e.target.value)} />
            </div>

            <div className="field">
              <label>Problem Statement</label>
              <textarea className="textarea" style={{ minHeight: 80 }} value={problemStatement} onChange={(e) => setProblemStatement(e.target.value)} />
            </div>

            <div className="field">
              <label>Personal Engineering Notes</label>
              <textarea
                className="textarea"
                style={{ minHeight: 80 }}
                placeholder="Track hackathon ideas, open questions, or next sprint tasks..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </>
        )}

        {tab === 'features' && (
          <>
            <div className="field">
              <label>Objectives (one per line)</label>
              <textarea className="textarea" style={{ minHeight: 90 }} value={objectivesText} onChange={(e) => setObjectivesText(e.target.value)} />
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Functional Requirements (one per line)</label>
                <textarea className="textarea" style={{ minHeight: 110 }} value={frText} onChange={(e) => setFrText(e.target.value)} />
              </div>
              <div className="field">
                <label>Non-Functional Requirements (one per line)</label>
                <textarea className="textarea" style={{ minHeight: 110 }} value={nfrText} onChange={(e) => setNfrText(e.target.value)} />
              </div>
            </div>

            <div className="editor-item-header">
              <h4 style={{ fontSize: '0.96rem' }}>Core Features ({coreFeatures.length})</h4>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addFeature}>
                <Icon name="plus" size={14} /> Add Feature
              </button>
            </div>

            {coreFeatures.map((f, idx) => (
              <div key={idx} className="editor-item-card">
                <div className="editor-item-header">
                  <strong style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Feature #{idx + 1}</strong>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeFeature(idx)}>
                    <Icon name="trash" size={13} /> Remove
                  </button>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label>Name</label>
                    <input className="input" value={f.name} onChange={(e) => updateFeature(idx, 'name', e.target.value)} placeholder="e.g., Smart Alerts" />
                  </div>
                  <div className="field">
                    <label>Priority</label>
                    <select className="select" value={f.priority} onChange={(e) => updateFeature(idx, 'priority', e.target.value)}>
                      <option value="MUST">MUST</option>
                      <option value="SHOULD">SHOULD</option>
                      <option value="COULD">COULD</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label>Description</label>
                  <input className="input" value={f.description} onChange={(e) => updateFeature(idx, 'description', e.target.value)} />
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'stack' && (
          <>
            <div className="form-grid-2">
              <div className="field">
                <label>Frontend Stack (comma-separated)</label>
                <input className="input" value={frontendStack} onChange={(e) => setFrontendStack(e.target.value)} />
              </div>
              <div className="field">
                <label>Backend Stack (comma-separated)</label>
                <input className="input" value={backendStack} onChange={(e) => setBackendStack(e.target.value)} />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Database Stack (comma-separated)</label>
                <input className="input" value={dbStack} onChange={(e) => setDbStack(e.target.value)} />
              </div>
              <div className="field">
                <label>AI &amp; Integrations (comma-separated)</label>
                <input className="input" value={aiStack} onChange={(e) => setAiStack(e.target.value)} />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>DevOps &amp; Hosting (comma-separated)</label>
                <input className="input" value={devopsStack} onChange={(e) => setDevopsStack(e.target.value)} />
              </div>
              <div className="field">
                <label>Architecture Pattern</label>
                <input className="input" value={archPattern} onChange={(e) => setArchPattern(e.target.value)} />
              </div>
            </div>

            <div className="field">
              <label>Tech Stack Justification</label>
              <textarea className="textarea" style={{ minHeight: 70 }} value={stackJustification} onChange={(e) => setStackJustification(e.target.value)} />
            </div>

            <div className="field">
              <label>System Architecture Summary</label>
              <textarea className="textarea" style={{ minHeight: 75 }} value={archSummary} onChange={(e) => setArchSummary(e.target.value)} />
            </div>

            <div className="field">
              <label>Deployment Strategy</label>
              <input className="input" value={deploymentStrategy} onChange={(e) => setDeploymentStrategy(e.target.value)} />
            </div>

            <div className="field">
              <label>Data Flow Steps (one per line)</label>
              <textarea className="textarea" style={{ minHeight: 90 }} value={dataFlowText} onChange={(e) => setDataFlowText(e.target.value)} />
            </div>

            <div className="editor-item-header">
              <h4 style={{ fontSize: '0.96rem' }}>Architecture Components ({archComponents.length})</h4>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addComponent}>
                <Icon name="plus" size={14} /> Add Component
              </button>
            </div>

            {archComponents.map((c, idx) => (
              <div key={idx} className="editor-item-card">
                <div className="editor-item-header">
                  <strong style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Component #{idx + 1}</strong>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeComponent(idx)}>
                    <Icon name="trash" size={13} /> Remove
                  </button>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label>Name</label>
                    <input className="input" value={c.name} onChange={(e) => updateComponent(idx, 'name', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Technology</label>
                    <input className="input" value={c.technology} onChange={(e) => updateComponent(idx, 'technology', e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label>Role</label>
                  <input className="input" value={c.role} onChange={(e) => updateComponent(idx, 'role', e.target.value)} />
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'schema' && (
          <>
            <div className="editor-item-header">
              <h4 style={{ fontSize: '0.96rem' }}>Database Tables ({schemaTables.length})</h4>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addTable}>
                <Icon name="plus" size={14} /> Add Table
              </button>
            </div>

            {schemaTables.map((t, tIdx) => (
              <div key={tIdx} className="editor-item-card">
                <div className="editor-item-header">
                  <strong style={{ fontSize: '0.88rem', color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>
                    {t.name || `table_${tIdx + 1}`}
                  </strong>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeTable(tIdx)}>
                    <Icon name="trash" size={13} /> Remove Table
                  </button>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label>Table Name</label>
                    <input className="input" value={t.name} onChange={(e) => updateTable(tIdx, 'name', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Description</label>
                    <input className="input" value={t.description} onChange={(e) => updateTable(tIdx, 'description', e.target.value)} />
                  </div>
                </div>

                <div className="editor-item-header" style={{ marginTop: 4 }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Columns</span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => addColumn(tIdx)}>
                    <Icon name="plus" size={13} /> Add Column
                  </button>
                </div>

                {t.columns.map((col, cIdx) => (
                  <div key={cIdx} className="editor-col-row">
                    <input
                      className="input"
                      placeholder="column_name"
                      value={col.name}
                      onChange={(e) => updateColumn(tIdx, cIdx, 'name', e.target.value)}
                    />
                    <input
                      className="input"
                      placeholder="BIGINT"
                      value={col.type}
                      onChange={(e) => updateColumn(tIdx, cIdx, 'type', e.target.value)}
                    />
                    <input
                      className="input"
                      placeholder="Constraints"
                      value={col.constraints}
                      onChange={(e) => updateColumn(tIdx, cIdx, 'constraints', e.target.value)}
                    />
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ color: 'var(--danger)' }}
                      title="Remove column"
                      onClick={() => removeColumn(tIdx, cIdx)}
                    >
                      <Icon name="x" size={14} />
                    </button>
                  </div>
                ))}

                <div className="field">
                  <label>Relationships (one per line)</label>
                  <textarea
                    className="textarea"
                    style={{ minHeight: 58 }}
                    value={t.relationshipsText}
                    onChange={(e) => updateTable(tIdx, 'relationshipsText', e.target.value)}
                    placeholder="e.g., 1:N with orders via user_id"
                  />
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'apis' && (
          <>
            <div className="editor-item-header">
              <h4 style={{ fontSize: '0.96rem' }}>API Endpoints ({apiEndpoints.length})</h4>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addEndpoint}>
                <Icon name="plus" size={14} /> Add Endpoint
              </button>
            </div>

            {apiEndpoints.map((ep, idx) => (
              <div key={idx} className="editor-item-card">
                <div className="editor-item-header">
                  <strong style={{ fontSize: '0.85rem', fontFamily: 'var(--font-mono)' }}>
                    {ep.method} {ep.path}
                  </strong>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removeEndpoint(idx)}>
                    <Icon name="trash" size={13} /> Remove
                  </button>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label>Method</label>
                    <select className="select" value={ep.method} onChange={(e) => updateEndpoint(idx, 'method', e.target.value)}>
                      <option value="GET">GET</option>
                      <option value="POST">POST</option>
                      <option value="PUT">PUT</option>
                      <option value="PATCH">PATCH</option>
                      <option value="DELETE">DELETE</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Path</label>
                    <input className="input" value={ep.path} onChange={(e) => updateEndpoint(idx, 'path', e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label>Description</label>
                  <input className="input" value={ep.description} onChange={(e) => updateEndpoint(idx, 'description', e.target.value)} />
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label>Request Body</label>
                    <input className="input" value={ep.requestBody} onChange={(e) => updateEndpoint(idx, 'requestBody', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Response Body</label>
                    <input className="input" value={ep.responseBody} onChange={(e) => updateEndpoint(idx, 'responseBody', e.target.value)} />
                  </div>
                </div>
                <label className="toggle-row" style={{ padding: '8px 12px' }}>
                  <input
                    type="checkbox"
                    checked={ep.authRequired}
                    onChange={(e) => updateEndpoint(idx, 'authRequired', e.target.checked)}
                  />
                  <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Authentication Required</span>
                </label>
              </div>
            ))}
          </>
        )}

        {tab === 'roadmap' && (
          <>
            <div className="form-grid-2">
              <div className="field">
                <label>Complexity Level</label>
                <select className="select" value={complexityLevel} onChange={(e) => setComplexityLevel(e.target.value)}>
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="VERY_HIGH">VERY HIGH</option>
                </select>
              </div>
              <div className="field">
                <label>Estimated Weeks</label>
                <input className="input" value={estimatedWeeks} onChange={(e) => setEstimatedWeeks(e.target.value)} />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Recommended Team Size</label>
                <input className="input" value={teamSize} onChange={(e) => setTeamSize(e.target.value)} />
              </div>
              <div className="field">
                <label>Complexity Summary</label>
                <input className="input" value={complexitySummary} onChange={(e) => setComplexitySummary(e.target.value)} />
              </div>
            </div>

            <div className="field">
              <label>Key Risks &amp; Mitigations (one per line)</label>
              <textarea className="textarea" style={{ minHeight: 80 }} value={risksText} onChange={(e) => setRisksText(e.target.value)} />
            </div>

            <div className="editor-item-header">
              <h4 style={{ fontSize: '0.96rem' }}>Roadmap Phases ({roadmapPhases.length})</h4>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addPhase}>
                <Icon name="plus" size={14} /> Add Phase
              </button>
            </div>

            {roadmapPhases.map((r, idx) => (
              <div key={idx} className="editor-item-card">
                <div className="editor-item-header">
                  <strong style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {r.phase || `Phase ${idx + 1}`}
                  </strong>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => removePhase(idx)}>
                    <Icon name="trash" size={13} /> Remove
                  </button>
                </div>
                <div className="form-grid-2">
                  <div className="field">
                    <label>Phase Label</label>
                    <input className="input" value={r.phase} onChange={(e) => updatePhase(idx, 'phase', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Duration</label>
                    <input className="input" value={r.duration} onChange={(e) => updatePhase(idx, 'duration', e.target.value)} placeholder="Weeks 1-2" />
                  </div>
                </div>
                <div className="field">
                  <label>Title</label>
                  <input className="input" value={r.title} onChange={(e) => updatePhase(idx, 'title', e.target.value)} />
                </div>
                <div className="field">
                  <label>Deliverables (one per line)</label>
                  <textarea className="textarea" style={{ minHeight: 75 }} value={r.deliverablesText} onChange={(e) => updatePhase(idx, 'deliverablesText', e.target.value)} />
                </div>
              </div>
            ))}
          </>
        )}
      </form>
    </Modal>
  )
}

export function RegenerateModal({ project, providers, onClose, onRegenerate, busy }) {
  const [provider, setProvider] = useState(project.provider || 'GEMINI')
  const [refinement, setRefinement] = useState('')
  const selectedMeta = providers.find((p) => p.id === provider)
  const [demoMode, setDemoMode] = useState(
    project.generationMode === 'DEMO_PREVIEW' || !selectedMeta?.configured
  )

  const handleSubmit = (e) => {
    e.preventDefault()
    onRegenerate({
      provider,
      refinementInstructions: refinement.trim() || null,
      demoMode,
    })
  }

  return (
    <Modal
      title="Regenerate Project Plan"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" form="regen-plan-form" className="btn btn-primary" disabled={busy}>
            {busy ? <span className="spinner" /> : <Icon name="refresh" size={15} />}
            Regenerate (v{project.version + 1})
          </button>
        </>
      }
    >
      <form id="regen-plan-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Regenerating re-runs the original prompt with your selected AI provider and optional
          refinement guidance. Your version number will increment to <strong>v{project.version + 1}</strong>.
        </p>

        <div className="provider-grid">
          {(providers.length
            ? providers
            : [
                { id: 'GEMINI', displayName: 'Google Gemini', model: 'gemini-2.5-flash', configured: false },
                { id: 'CLAUDE', displayName: 'Anthropic Claude', model: 'claude-sonnet-4-20250514', configured: false },
              ]
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              className={`provider-card ${provider === p.id ? 'selected' : ''}`}
              onClick={() => setProvider(p.id)}
            >
              <div className="provider-card-top">
                <span className="provider-card-title">{p.displayName}</span>
                <span className={`badge ${p.configured ? 'badge-live' : 'badge-demo'}`}>
                  {p.configured ? 'Live' : 'No Key'}
                </span>
              </div>
              <span className="provider-card-model">{p.model}</span>
            </button>
          ))}
        </div>

        <div className="field">
          <label>Refinement Instructions (Optional)</label>
          <textarea
            className="textarea"
            style={{ minHeight: 96 }}
            placeholder="e.g., Focus on hackathon MVP scope (2 weeks), add real-time WebSocket chat, and emphasize security requirements..."
            value={refinement}
            onChange={(e) => setRefinement(e.target.value)}
          />
        </div>

        <label className={`toggle-row ${demoMode ? 'warning' : ''}`}>
          <input type="checkbox" checked={demoMode} onChange={(e) => setDemoMode(e.target.checked)} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Use Demo Preview Mode</div>
            <div className="field-hint">
              Safe offline regeneration without consuming live API credits.
            </div>
          </div>
        </label>
      </form>
    </Modal>
  )
}
