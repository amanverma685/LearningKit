import type { FailureMode, FlowStep } from '../flow/types'
import { getWireEvents } from '../flow/sim'
import { useElapsedMs } from '../hooks/useElapsedMs'
import { useMemo } from 'react'
import './DataInspector.css'

type Props = {
  step: FlowStep
  failureMode: FailureMode
  isPlaying: boolean
  speed: number
  canAnimate: boolean
  minimized: boolean
  onToggleMinimized: () => void
}

function Block({ title, body }: { title: string; body: string }) {
  return (
    <div className="block">
      <div className="blockTitle">{title}</div>
      <pre className="code">{body}</pre>
    </div>
  )
}

function fmtMs(ms: number): string {
  return `${Math.max(0, Math.round(ms))}ms`
}

export function DataInspector({ step, failureMode, isPlaying, speed, canAnimate, minimized, onToggleMinimized }: Props) {
  const events = useMemo(() => getWireEvents(step, failureMode), [step, failureMode])
  const elapsed = useElapsedMs(isPlaying && canAnimate, speed)

  const visible = events.filter((e) => e.atMs <= elapsed)
  const lastReq = [...visible].reverse().find((e) => e.direction === 'client->server' && e.payload)?.payload ?? null
  const lastRes = [...visible].reverse().find((e) => e.direction === 'server->client' && e.payload)?.payload ?? null

  const failureNote =
    failureMode === 'dns_failure' && step.id === 'dns'
      ? 'DNS failure simulation is ON: resolver cannot return an IP, so subsequent steps cannot proceed.'
      : null

  return (
    <div className={`inspectorDock ${minimized ? 'minimized' : ''}`} role="dialog" aria-label="Data inspector">
      <div className={`inspectorCard inspectorDockCard ${minimized ? 'minimized' : ''}`}>
        <div className="inspectorHeader">
          <div>
            <div className="inspectorTitle">Data Inspector</div>
            <div className="inspectorSub">{step.title}</div>
          </div>
          <button className="closeBtn" onClick={onToggleMinimized} aria-label={minimized ? 'Expand inspector' : 'Minimize inspector'}>
            {minimized ? 'Expand' : 'Minimize'}
          </button>
        </div>

        {!minimized ? (
          <>
            {failureNote ? <div className="note">{failureNote}</div> : null}

            <div className="inspectorBody">
              <div className="rtHeader">
                <div className="rtTitle">Realtime wire log</div>
                <div className="rtMeta">
                  <span className="pillTiny">
                    Elapsed: <span className="mono">{fmtMs(elapsed)}</span>
                  </span>
                  <span className="pillTiny">
                    Speed: <span className="mono">{speed.toFixed(2)}x</span>
                  </span>
                  <span className="pillTiny">
                    Playing: <span className="mono">{isPlaying ? 'yes' : 'no'}</span>
                  </span>
                </div>
              </div>

              <div className="rtGrid">
                <div className="rtCol">
                  <div className="rtColTitle">Request (client → server)</div>
                  {lastReq ? <pre className="code wide">{lastReq}</pre> : <div className="empty">Waiting…</div>}
                </div>
                <div className="rtCol">
                  <div className="rtColTitle">Response (server → client)</div>
                  {lastRes ? <pre className="code wide">{lastRes}</pre> : <div className="empty">Waiting…</div>}
                </div>
              </div>

              <div className="block">
                <div className="blockTitle">Wire log (updates as the animation plays)</div>
                <div className="log">
                  {events.map((e) => {
                    const active = e.atMs <= elapsed
                    const dir = e.direction === 'client->server' ? '→' : e.direction === 'server->client' ? '←' : '•'
                    return (
                      <div key={e.id} className={`logRow ${active ? 'active' : ''}`}>
                        <div className="logTime">{fmtMs(e.atMs)}</div>
                        <div className="logProto">{e.protocol}</div>
                        <div className="logDir">{dir}</div>
                        <div className="logTitle">{e.title}</div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {step.data.http?.request ? <Block title="HTTP Request (full sample)" body={step.data.http.request} /> : null}
              {step.data.http?.response ? <Block title="HTTP Response (full sample)" body={step.data.http.response} /> : null}
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}


