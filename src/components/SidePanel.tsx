import type { FailureMode, FlowStep, Protocol, StepId } from '../flow/types'
import './SidePanel.css'

type Props = {
  steps: FlowStep[]
  step: FlowStep
  currentStepId: StepId
  protocolColors: Record<Protocol, string>
  failureMode: FailureMode
  onSelectStep: (id: StepId) => void
}

export function SidePanel({ steps, step, currentStepId, protocolColors, failureMode, onSelectStep }: Props) {
  const failureActive = failureMode === 'dns_failure' && step.id === 'dns'

  return (
    <div className="sidePanel">
      <div className="stepList" aria-label="Steps list">
        <div className="stepListTitle">Steps</div>
        <div className="stepListItems">
          {steps.map((s, idx) => {
            const active = s.id === currentStepId
            return (
              <button
                key={s.id}
                className={`stepItem ${active ? 'active' : ''}`}
                onClick={() => onSelectStep(s.id)}
                aria-current={active ? 'step' : undefined}
                title={s.title}
              >
                <span className="stepNum">{idx + 1}</span>
                <span className="stepText">
                  <span className="stepTitleText">{s.title}</span>
                  <span className="stepSubText">{s.summary}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="panelHeader">
        <div className="panelTitle">{step.title}</div>
        <div className="panelSummary">{step.summary}</div>
        <div className="panelChips">
          {step.protocols.length ? (
            step.protocols.map((p) => (
              <span key={p} className="chip" style={{ borderColor: `${protocolColors[p]}66` }}>
                <span className="chipDot" style={{ background: protocolColors[p] }} />
                {p}
              </span>
            ))
          ) : (
            <span className="chip subtle">No network protocol focus</span>
          )}
          <span className="chip subtle">
            Latency: <span className="mono">{step.latencyMs.min}–{step.latencyMs.max}ms</span>
          </span>
        </div>
      </div>

      {failureActive ? (
        <div className="callout error">
          <div className="calloutTitle">Simulated: DNS failure</div>
          <div className="calloutBody">
            Resolver cannot complete recursion (timeout/SERVFAIL). No IP → no TCP/TLS/HTTP can start.
          </div>
        </div>
      ) : null}

      <div className="panelBody">
        <div className="section">
          <div className="sectionTitle">What happens</div>
          <ul className="bullets">
            {step.what.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>

        <div className="section">
          <div className="sectionTitle">Why it happens</div>
          <ul className="bullets">
            {step.why.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>

        <div className="section">
          <div className="sectionTitle">Data transferred</div>
          <div className="muted">
            Live request/response details appear in the docked Data Inspector (bottom-right).
          </div>
        </div>
      </div>
    </div>
  )
}


