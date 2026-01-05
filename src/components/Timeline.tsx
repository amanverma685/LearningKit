import type { FlowStep, StepId } from '../flow/types'
import './Timeline.css'

type Props = {
  steps: FlowStep[]
  currentStepId: StepId
  onSelect: (id: StepId) => void
}

export function Timeline({ steps, currentStepId, onSelect }: Props) {
  return (
    <div className="timeline" aria-label="Step timeline">
      {steps.map((s, idx) => {
        const active = s.id === currentStepId
        return (
          <button
            key={s.id}
            className={`tick ${active ? 'active' : ''}`}
            onClick={() => onSelect(s.id)}
            title={`${idx + 1}. ${s.title}`}
            aria-current={active ? 'step' : undefined}
          >
            <span className="dot" />
            <span className="label">
              {idx + 1}. {s.title}
            </span>
          </button>
        )
      })}
    </div>
  )
}


