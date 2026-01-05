import type { NodeId, StepId } from '../flow/types'
import { NODE_DETAILS } from '../flow/nodeDetails'
import './NodeDetailsPopup.css'

type Props = {
  nodeId: NodeId
  onClose: () => void
  onStartFromNode: (id: NodeId) => void
  onJumpToStep: (id: StepId) => void
}

export function NodeDetailsPopup({ nodeId, onClose, onStartFromNode, onJumpToStep }: Props) {
  const d = NODE_DETAILS[nodeId]

  return (
    <div className="nodePopupOverlay" role="dialog" aria-modal="true" aria-label="Node details popup">
      <div className="nodePopupCard">
        <div className="nodePopupHeader">
          <div>
            <div className="nodePopupTitle">{d.title}</div>
            {d.subtitle ? <div className="nodePopupSub">{d.subtitle}</div> : null}
          </div>
          <div className="nodePopupHeaderBtns">
            <button className="nodePopupBtn primary" onClick={() => onStartFromNode(nodeId)} aria-label="Start flow from this node">
              Start from here
            </button>
            <button className="nodePopupBtn" onClick={onClose} aria-label="Close node details">
              Close
            </button>
          </div>
        </div>

        <div className="nodePopupBody">
          <div className="nodePopupSection">
            <div className="nodePopupSectionTitle">Purpose</div>
            <div className="nodePopupText">{d.purpose}</div>
          </div>

          <div className="nodePopupGrid">
            <div className="nodePopupSection">
              <div className="nodePopupSectionTitle">What it does</div>
              <ul className="nodePopupList">
                {d.whatItDoes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div className="nodePopupSection">
              <div className="nodePopupSectionTitle">Why it matters</div>
              <ul className="nodePopupList">
                {d.whyItMatters.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="nodePopupSection">
            <div className="nodePopupSectionTitle">Jump to related step</div>
            <div className="nodePopupSteps">
              {d.relatedSteps.map((s) => (
                <button key={s} className="nodePopupPill" onClick={() => onJumpToStep(s)}>
                  {s}
                </button>
              ))}
            </div>
            <div className="nodePopupHint">Tip: these step IDs match the timeline/step list.</div>
          </div>
        </div>
      </div>
      <div className="nodePopupBackdrop" onClick={onClose} aria-hidden="true" />
    </div>
  )
}


