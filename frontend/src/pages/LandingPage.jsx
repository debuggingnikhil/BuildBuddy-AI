import { Icon } from '../components/Icons.jsx'

const CAPABILITIES = [
  { icon: 'sparkles', title: 'Project Overview', desc: 'Crisp executive summary and value proposition.' },
  { icon: 'alert', title: 'Problem Statement', desc: 'Clear real-world pain point framing.' },
  { icon: 'target', title: 'Objectives', desc: 'Measurable outcomes and success criteria.' },
  { icon: 'check', title: 'Functional Reqs', desc: 'Concrete user flows and system behaviors.' },
  { icon: 'shield', title: 'Non-Functional Reqs', desc: 'Security, latency, scalability & accessibility.' },
  { icon: 'layers', title: 'Core Features', desc: 'Prioritized MUST / SHOULD / COULD backlog.' },
  { icon: 'cpu', title: 'Tech Stack', desc: 'Tailored frontend, backend, DB & DevOps choices.' },
  { icon: 'database', title: 'Database Schema', desc: 'Tables, columns, SQL types & relationships.' },
  { icon: 'code', title: 'REST API Endpoints', desc: 'HTTP methods, routes, auth & sample payloads.' },
  { icon: 'globe', title: 'System Architecture', desc: 'Visual component flow & deployment plan.' },
  { icon: 'calendar', title: 'Development Roadmap', desc: 'Phased milestones with concrete deliverables.' },
  { icon: 'info', title: 'Complexity Estimate', desc: 'Timeline, team size & risk mitigations.' },
]

export function LandingPage({ navigate, providers }) {
  const configuredCount = providers.filter((p) => p.configured).length

  return (
    <div>
      {/* Hero */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">
              <Icon name="sparkles" size={14} />
              Dual-AI Architecture Planner · Gemini &amp; Claude
            </div>
            <h1 className="hero-title">
              Turn plain-English ideas into{' '}
              <span className="gradient-text">engineering-ready</span> blueprints.
            </h1>
            <p className="hero-subtitle">
              BuildBuddy AI transforms your software concept into a complete project plan —
              requirements, tech stack, database schema, REST APIs, system architecture, roadmap,
              and complexity estimate — backed by Java Spring Boot, React, and your choice of
              Google Gemini or Anthropic Claude.
            </p>
            <div className="hero-cta-row">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => navigate('/generate')}>
                <Icon name="sparkles" size={18} />
                Launch Planner Studio
              </button>
              <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate('/dashboard')}>
                Open Dashboard
                <Icon name="arrow-right" size={17} />
              </button>
            </div>
            <div className="hero-meta-row">
              <span className="hero-meta-item">
                <Icon name="check" size={15} /> 12 structured blueprint sections
              </span>
              <span className="hero-meta-item">
                <Icon name="lock" size={15} /> Backend-only secret handling
              </span>
              <span className="hero-meta-item">
                <Icon name="database" size={15} /> H2 dev &amp; MySQL ready
              </span>
            </div>
          </div>

          <div className="preview-window" aria-label="Example generated project plan preview">
            <div className="preview-topbar">
              <div className="window-dots">
                <span />
                <span />
                <span />
              </div>
              <span className="badge badge-primary">Blueprint Preview</span>
            </div>
            <div className="preview-body">
              <div className="preview-prompt">
                <strong style={{ color: 'var(--text)' }}>Prompt:</strong> &ldquo;Smart personal
                budget tracker with CSV import, recurring bill radar, and AI monthly cash-flow
                insights.&rdquo;
              </div>

              <div className="preview-output-grid">
                <div className="preview-mini-card">
                  <div className="preview-mini-label">Complexity</div>
                  <div className="preview-mini-value">MEDIUM · 6–8 weeks</div>
                </div>
                <div className="preview-mini-card">
                  <div className="preview-mini-label">Core Stack</div>
                  <div className="preview-mini-value">React · Spring Boot · MySQL</div>
                </div>
                <div className="preview-mini-card">
                  <div className="preview-mini-label">Schema Tables</div>
                  <div className="preview-mini-value">users, accounts, txns, budgets</div>
                </div>
                <div className="preview-mini-card">
                  <div className="preview-mini-label">AI Provider</div>
                  <div className="preview-mini-value">Gemini / Claude Switchable</div>
                </div>
              </div>

              <div className="preview-code">
                <div><span className="m-get">GET   </span> /api/v1/dashboard/summary</div>
                <div><span className="m-post">POST  </span> /api/v1/transactions/import</div>
                <div><span className="m-put">PUT   </span> /api/v1/transactions/{'{id}'}</div>
                <div><span className="m-post">POST  </span> /api/v1/insights/generate</div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>Export to Markdown · Version history · Full CRUD</span>
                <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                  {configuredCount > 0 ? `${configuredCount} AI key(s) live` : 'Demo Preview Ready'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="landing-section">
        <div className="container">
          <div className="section-header-center">
            <h2>From raw spark to buildable spec in three steps</h2>
            <p>Designed for hackathons, capstone projects, startup MVPs, and software engineering interviews.</p>
          </div>
          <div className="steps-grid">
            <div className="card card-hover">
              <div className="step-num">1</div>
              <h3 style={{ fontSize: '1.12rem', marginBottom: 8 }}>Describe your idea</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Enter your concept in plain English and optionally add your target audience or
                preferred stack.
              </p>
            </div>
            <div className="card card-hover">
              <div className="step-num">2</div>
              <h3 style={{ fontSize: '1.12rem', marginBottom: 8 }}>Choose Gemini or Claude</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Switch between Google Gemini and Anthropic Claude through a pluggable Spring Boot
                service strategy — or preview safely in Demo Mode without keys.
              </p>
            </div>
            <div className="card card-hover">
              <div className="step-num">3</div>
              <h3 style={{ fontSize: '1.12rem', marginBottom: 8 }}>Refine, save &amp; export</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Inspect visual architecture flows, edit any section, regenerate with refined
                instructions, persist to JPA/H2 (or MySQL), and download Markdown docs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 12 Sections */}
      <section className="landing-section" style={{ background: 'var(--bg-subtle)' }}>
        <div className="container">
          <div className="section-header-center">
            <h2>Every blueprint covers 12 engineering dimensions</h2>
            <p>Structured JSON output validated and persisted cleanly by the Spring Boot API.</p>
          </div>
          <div className="capabilities-grid">
            {CAPABILITIES.map((cap) => (
              <div key={cap.title} className="cap-card">
                <div className="cap-icon">
                  <Icon name={cap.icon} size={18} />
                </div>
                <h3>{cap.title}</h3>
                <p>{cap.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="landing-section">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2>Ready to architect your next project?</h2>
              <p>
                Explore pre-seeded example blueprints in the dashboard or generate a brand-new
                software specification right now.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-lg"
                style={{ background: '#fff', color: '#312e81' }}
                onClick={() => navigate('/generate')}
              >
                <Icon name="sparkles" size={18} />
                Start Planning
              </button>
              <button
                type="button"
                className="btn btn-lg"
                style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}
                onClick={() => navigate('/projects')}
              >
                View Saved Plans
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
