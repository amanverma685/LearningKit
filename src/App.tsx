import './App.css'
import { useEffect, useMemo, useState } from 'react'
import { DataInspector } from './components/DataInspector'
import { FlowStage } from './components/FlowStage'
import { SidePanel } from './components/SidePanel'
import { Timeline } from './components/Timeline'
import { Controls } from './components/Controls'
import { FLOW_EDGES, FLOW_NODES, PROTOCOL_COLORS, START_STEP_BY_NODE, STEPS } from './flow/model'
import type { FailureMode, NodeId, StepId } from './flow/types'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion'
import { NodeDetailsPopup } from './components/NodeDetailsPopup'

function App() {
  const prefersReducedMotion = usePrefersReducedMotion()

  const [currentStepId, setCurrentStepId] = useState<StepId>(STEPS[0]!.id)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [failureMode, setFailureMode] = useState<FailureMode>('none')
  const [isMaximized, setIsMaximized] = useState(false)
  const [inspectorMinimized, setInspectorMinimized] = useState(false)
  const [selectedNodeId, setSelectedNodeId] = useState<NodeId | null>(null)

  const stepsById = useMemo(() => new Map(STEPS.map((s) => [s.id, s])), [])
  const currentStep = stepsById.get(currentStepId) ?? STEPS[0]!
  const stepIndex = useMemo(
    () => Math.max(0, STEPS.findIndex((s) => s.id === currentStepId)),
    [currentStepId],
  )

  const canAnimate = !prefersReducedMotion

  const selectStepByIndex = (idx: number) => {
    const next = STEPS[Math.min(STEPS.length - 1, Math.max(0, idx))]
    if (!next) return
    setCurrentStepId(next.id)
  }

  const goPrev = () => selectStepByIndex(stepIndex - 1)
  const goNext = () => selectStepByIndex(stepIndex + 1)

  // Playback: advance by step "duration" (scaled by speed). Stops on DNS failure simulation.
  useEffect(() => {
    if (!isPlaying) return

    const isDnsStep = currentStepId === 'dns'
    if (failureMode === 'dns_failure' && isDnsStep) {
      setIsPlaying(false)
      return
    }

    const durationMs = Math.max(600, Math.round(currentStep.durationMs / Math.max(0.25, speed)))
    const t = window.setTimeout(() => {
      if (stepIndex >= STEPS.length - 1) {
        setIsPlaying(false)
        return
      }
      selectStepByIndex(stepIndex + 1)
    }, durationMs)
    return () => window.clearTimeout(t)
  }, [isPlaying, canAnimate, currentStepId, currentStep.durationMs, speed, failureMode, stepIndex])

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault()
        setIsPlaying((p) => !p)
      }
      if (e.key === 'Escape') setInspectorMinimized(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex])

  return (
    <div className={`appRoot ${isMaximized ? 'maximized' : ''}`}>
      <header className="topBar">
        <div className="brand">
          <div className="brandTitle">Web Request Flow Lab</div>
          <div className="brandSub">
            Interactive visualization: type <span className="mono">www.google.com</span> → DNS → TCP →
            TLS → HTTP → edge → backend → render
          </div>
        </div>
        <div className="topBarRight">
          <button
            className="ghostBtn"
            onClick={async () => {
              // Prefer real fullscreen if allowed, but also support CSS-only maximize.
              const docEl = document.documentElement as HTMLElement & {
                requestFullscreen?: () => Promise<void>
              }
              const doc = document as Document & { exitFullscreen?: () => Promise<void>; fullscreenElement?: Element | null }

              if (!isMaximized) {
                try {
                  await docEl.requestFullscreen?.()
                } catch {
                  // ignore; CSS maximize still applies
                }
                setIsMaximized(true)
              } else {
                try {
                  await doc.exitFullscreen?.()
                } catch {
                  // ignore
                }
                setIsMaximized(false)
              }
            }}
            aria-pressed={isMaximized}
          >
            {isMaximized ? 'Exit Maximize' : 'Maximize'}
          </button>
        </div>
      </header>

      <main className="mainGrid">
        <section className="stageWrap" aria-label="Network flow stage">
          <FlowStage
            nodes={FLOW_NODES}
            edges={FLOW_EDGES}
            protocolColors={PROTOCOL_COLORS}
            step={currentStep}
            stepIndex={stepIndex}
            totalSteps={STEPS.length}
            failureMode={failureMode}
            speed={speed}
            canAnimate={canAnimate}
            onNodeClick={(nodeId) => {
              setIsPlaying(false)
              setSelectedNodeId(nodeId)
            }}
          />

          <div className="controlsDock">
            <Controls
              isPlaying={isPlaying}
              canAnimate={canAnimate}
              speed={speed}
              failureMode={failureMode}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onPrev={goPrev}
              onNext={goNext}
              onRestart={() => {
                setIsPlaying(false)
                setCurrentStepId(STEPS[0]!.id)
              }}
              onSpeed={setSpeed}
              onFailureMode={setFailureMode}
            />
            <Timeline
              steps={STEPS}
              currentStepId={currentStepId}
              onSelect={(id) => {
                setIsPlaying(false)
                setCurrentStepId(id)
              }}
            />
          </div>
        </section>

        <aside className="panelWrap" aria-label="Step explanation panel">
          <SidePanel
            steps={STEPS}
            step={currentStep}
            currentStepId={currentStepId}
            protocolColors={PROTOCOL_COLORS}
            failureMode={failureMode}
            onSelectStep={(id) => {
              setIsPlaying(false)
              setCurrentStepId(id)
            }}
          />
        </aside>
      </main>

      <DataInspector
        key={currentStepId}
        step={currentStep}
        failureMode={failureMode}
        isPlaying={isPlaying}
        speed={speed}
        canAnimate={canAnimate}
        minimized={inspectorMinimized}
        onToggleMinimized={() => setInspectorMinimized((v) => !v)}
      />

      {selectedNodeId ? (
        <NodeDetailsPopup
          nodeId={selectedNodeId}
          onClose={() => setSelectedNodeId(null)}
          onStartFromNode={(nodeId) => {
            setSelectedNodeId(null)
            setIsPlaying(true)
            setCurrentStepId(START_STEP_BY_NODE[nodeId])
          }}
          onJumpToStep={(id) => {
            setSelectedNodeId(null)
            setIsPlaying(false)
            setCurrentStepId(id)
          }}
        />
      ) : null}
    </div>
  )
}

export default App
