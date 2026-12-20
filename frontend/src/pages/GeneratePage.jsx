import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { Icon } from '../components/Icons.jsx'

const STARTER_IDEAS = [
  {
    label: 'FinTech Budget App',
    prompt:
      'Build a smart personal budget tracker with bank CSV import, recurring subscription detection, category spending alerts, and monthly AI savings recommendations.',
    audience: 'College students and young professionals',
    stack: 'React, Vite, Spring Boot, MySQL',
  },
  {
    label: 'Health Clinic Portal',
    prompt:
      'Create a telehealth clinic appointment booking and patient wellness portal with doctor schedules, daily habit check-ins, and AI-drafted visit summaries.',
    audience: 'Patients and independent clinics',
    stack: 'React, Spring Boot, MySQL',
  },
  {
    label: 'Adaptive EdTech LMS',
    prompt:
      'Design an adaptive coding interview prep and quiz platform with spaced repetition flashcards, mastery heatmaps, and AI-generated practice drills.',
    audience: 'CS students and bootcamp graduates',
    stack: 'React, Vite, Spring Boot, H2/MySQL',
  },
  {
    label: 'Niche E-Commerce Suite',
    prompt:
      'Build a handmade crafts marketplace with variant inventory management, atomic checkout, order status tracking, and AI product listing enhancement.',
    audience: 'Independent makers and online shoppers',
    stack: 'React, Spring Boot, MySQL, Redis',
  },
]

const GENERATION_STEPS = [
  'Analyzing project domain & problem statement',
  'Drafting functional & non-functional requirements',
  'Designing normalized database schema & REST endpoints',
  'Mapping system architecture & phased roadmap',
]

export function GeneratePage({ navigate, providers, notify }) {
  const [prompt, setPrompt] = useState(() => {
    const saved = sessionStorage.getItem('buildbuddy_quick_prompt')
    if (saved) {
      sessionStorage.removeItem('buildbuddy_quick_prompt')
      return saved
    }
    return ''
  })
  const [provider, setProvider] = useState('GEMINI')
  const [targetAudience, setTargetAudience] = useState('')
  const [preferredStack, setPreferredStack] = useState('React, Vite, Spring Boot, MySQL')
  const [saveImmediately, setSaveImmediately] = useState(true)
  const [demoMode, setDemoMode] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const [error, setError] = useState(null)

  const selectedProviderMeta = providers.find((p) => p.id === provider)
  const keyMissing = selectedProviderMeta ? !selectedProviderMeta.configured : false

  useEffect(() => {
    if (!generating) {
      return
    }
    const id = setInterval(() => {
      setActiveStep((prev) => (prev < GENERATION_STEPS.length - 1 ? prev + 1 : prev))
    }, 900)
    return () => clearInterval(id)
  }, [generating])

  const applyStarter = (idea) => {
    setPrompt(idea.prompt)
    setTargetAudience(idea.audience)
    setPreferredStack(idea.stack)
    setError(null)
  }

  const submitGeneration = async (forceDemo = demoMode) => {
    setError(null)
    if (prompt.trim().length < 12) {
      setError({
        message: 'Please describe your software idea in at least 12 characters so the planner has enough context.',
      })
      return
    }

    setActiveStep(0)
    setGenerating(true)
    try {
      const created = await api.generateProject({
        prompt: prompt.trim(),
        provider,
        targetAudience: targetAudience.trim() || null,
        preferredStack: preferredStack.trim() || null,
        saveImmediately,
        demoMode: forceDemo,
      })
      notify(
        forceDemo
          ? 'Generated Demo Preview blueprint successfully!'
          : `Blueprint generated with ${created.provider}!`,
        'success'
      )
      navigate(`/projects/${created.id}`)
    } catch (err) {
      setError(err)
      notify(err.message, 'error')
    } finally {
      setGenerating(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    submitGeneration(demoMode)
  }

  if (generating) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="card loading-overlay-card">
            <div className="pulse-orb">
              <Icon name="sparkles" size={32} />
            </div>
            <h1 style={{ fontSize: '1.65rem', marginBottom: 8 }}>
              Architecting your blueprint...
            </h1>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto' }}>
              {demoMode
                ? 'Building a domain-tailored Demo Preview blueprint locally via Spring Boot.'
                : `Calling ${selectedProviderMeta?.displayName || provider} to generate your structured engineering plan.`}
            </p>
            <div className="progress-steps">
              {GENERATION_STEPS.map((label, idx) => (
                <div
                  key={label}
                  className={`progress-step ${idx < activeStep ? 'done' : idx === activeStep ? 'active' : ''}`}
                >
                  {idx < activeStep ? (
                    <Icon name="check" size={16} />
                  ) : idx === activeStep ? (
                    <span className="spinner" />
                  ) : (
                    <span style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid var(--border-strong)' }} />
                  )}
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Planner Studio</h1>
            <p>Describe your software project idea and choose your AI provider to generate a full blueprint.</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/projects')}>
            <Icon name="folder" size={16} />
            Saved Projects
          </button>
        </div>

        <div className="studio-layout">
          <form className="card" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Prompt Input */}
            <div className="field">
              <label htmlFor="project-prompt">Project Idea *</label>
              <textarea
                id="project-prompt"
                className="textarea"
                rows={5}
                placeholder="Describe what you want to build, who it helps, key workflows, and any special features (e.g., 'Build a collaborative hackathon team finder app where developers match by skills, chat in real time, and track project milestones...')"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                required
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                <span>Tip: Include user roles, core features, or integrations for sharper results.</span>
                <span>{prompt.length} / 4000</span>
              </div>
              <div className="prompt-chips">
                {STARTER_IDEAS.map((idea) => (
                  <button
                    key={idea.label}
                    type="button"
                    className="chip-btn"
                    onClick={() => applyStarter(idea)}
                  >
                    + {idea.label}
                  </button>
                ))}
              </div>
            </div>

            {/* AI Provider Selector */}
            <div className="field">
              <label>Select AI Provider *</label>
              <div className="provider-grid">
                {(providers.length
                  ? providers
                  : [
                      {
                        id: 'GEMINI',
                        displayName: 'Google Gemini',
                        model: 'gemini-2.5-flash',
                        configured: false,
                        envVarName: 'GEMINI_API_KEY',
                        description: 'Fast structured JSON generation via Google Gemini REST API.',
                      },
                      {
                        id: 'CLAUDE',
                        displayName: 'Anthropic Claude',
                        model: 'claude-sonnet-4-20250514',
                        configured: false,
                        envVarName: 'ANTHROPIC_API_KEY',
                        description: 'Deep architectural reasoning via Anthropic Messages API.',
                      },
                    ]
                ).map((p) => {
                  const selected = provider === p.id
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`provider-card ${selected ? 'selected' : ''}`}
                      onClick={() => {
                        setProvider(p.id)
                        setError(null)
                      }}
                    >
                      <div className="provider-card-top">
                        <span className="provider-card-title">{p.displayName}</span>
                        <span className={`badge ${p.configured ? 'badge-live' : 'badge-demo'}`}>
                          {p.configured ? 'Live' : 'No Key'}
                        </span>
                      </div>
                      <span className="provider-card-model">{p.model}</span>
                      <span className="provider-card-desc">{p.description}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Optional Context */}
            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="target-audience">Target Audience (Optional)</label>
                <input
                  id="target-audience"
                  type="text"
                  className="input"
                  placeholder="e.g., Students, SMB teams, developers"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="preferred-stack">Preferred Tech Stack (Optional)</label>
                <input
                  id="preferred-stack"
                  type="text"
                  className="input"
                  placeholder="e.g., React, Spring Boot, MySQL"
                  value={preferredStack}
                  onChange={(e) => setPreferredStack(e.target.value)}
                />
              </div>
            </div>

            {/* Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label className="toggle-row">
                <input
                  type="checkbox"
                  checked={saveImmediately}
                  onChange={(e) => setSaveImmediately(e.target.checked)}
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Save directly to Saved Projects</div>
                  <div className="field-hint">
                    When unchecked, the plan is still stored in your project history so you can bookmark it later.
                  </div>
                </div>
              </label>

              <label className={`toggle-row ${demoMode || keyMissing ? 'warning' : ''}`}>
                <input
                  type="checkbox"
                  checked={demoMode}
                  onChange={(e) => {
                    setDemoMode(e.target.checked)
                    setError(null)
                  }}
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    Explicit Demo Preview Mode (No API key / zero paid API cost)
                  </div>
                  <div className="field-hint">
                    Generates a domain-tailored sample blueprint on the Spring Boot backend without calling an external AI API. Clearly tagged as <strong>DEMO PREVIEW</strong>.
                  </div>
                </div>
              </label>
            </div>

            {keyMissing && !demoMode && (
              <div className="alert alert-warning">
                <Icon name="alert" size={18} />
                <div style={{ flex: 1 }}>
                  <strong>{selectedProviderMeta.displayName} API key is not set.</strong>
                  <div style={{ fontSize: '0.84rem', marginTop: 4 }}>
                    Set <code>{selectedProviderMeta.envVarName}</code> in your OS environment variables and restart the backend for live AI output — or run this prompt explicitly in Demo Preview Mode.
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 10 }}
                    onClick={() => {
                      setDemoMode(true)
                      submitGeneration(true)
                    }}
                  >
                    <Icon name="sparkles" size={14} />
                    Generate with Demo Preview Mode
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="alert alert-danger">
                <Icon name="alert" size={18} />
                <div>
                  <strong>Generation could not complete</strong>
                  <div style={{ fontSize: '0.85rem', marginTop: 4 }}>{error.message}</div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setPrompt('')
                  setTargetAudience('')
                  setError(null)
                }}
              >
                Clear
              </button>
              <button type="submit" className="btn btn-primary btn-lg">
                <Icon name="sparkles" size={18} />
                {demoMode ? 'Generate Demo Preview' : `Generate with ${provider === 'CLAUDE' ? 'Claude' : 'Gemini'}`}
              </button>
            </div>
          </form>

          {/* Info Sidebar */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <h3 style={{ fontSize: '1.02rem', marginBottom: 12 }}>What BuildBuddy generates</h3>
              <ul className="bullet-list">
                {[
                  'Executive overview & problem statement',
                  'Objectives, FRs & measurable NFRs',
                  'Prioritized core feature backlog',
                  'Tailored full-stack tech recommendation',
                  'Relational database schema tables',
                  'REST API endpoint specs & JSON samples',
                  'Visual system architecture data flow',
                  'Phased roadmap & complexity risks',
                ].map((item) => (
                  <li key={item} style={{ padding: '8px 10px', fontSize: '0.85rem' }}>
                    <span className="bullet-dot" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Icon name="lock" size={16} />
                <h3 style={{ fontSize: '0.98rem' }}>Security &amp; Cost Safety</h3>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                API keys are read strictly inside Spring Boot via <code>GEMINI_API_KEY</code> and{' '}
                <code>ANTHROPIC_API_KEY</code>. No secret ever reaches your browser bundle. When keys
                are absent, BuildBuddy never fakes a live AI call — it returns a clear HTTP 503 unless
                you explicitly select Demo Preview Mode.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
