import type { FailureMode, FlowEdge, FlowNode, FlowStep, Protocol } from '../flow/types'
import { useMemo } from 'react'
import { useRafTime } from '../hooks/useRafTime'
import { NodeIcon } from './NodeIcon'
import './FlowStage.css'

type Props = {
  nodes: FlowNode[]
  edges: FlowEdge[]
  protocolColors: Record<Protocol, string>
  step: FlowStep
  stepIndex: number
  totalSteps: number
  failureMode: FailureMode
  speed: number
  canAnimate: boolean
  onNodeClick: (nodeId: FlowNode['id']) => void
}

type Point = { x: number; y: number }

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function pointAlong(a: Point, b: Point, t: number): Point {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }
}

function normalOffset(a: Point, b: Point, mag: number): Point {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  // Perpendicular unit vector
  const nx = -dy / len
  const ny = dx / len
  return { x: nx * mag, y: ny * mag }
}

function linePath(a: Point, b: Point): string {
  // Slight curve for readability
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const dx = b.x - a.x
  const dy = b.y - a.y
  const c1 = { x: mx - dy * 0.08, y: my + dx * 0.08 }
  const c2 = { x: mx + dy * 0.08, y: my - dx * 0.08 }
  return `M ${a.x} ${a.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`
}

function stepColorForEdge(step: FlowStep, edge: FlowEdge): Protocol {
  // Handshake steps color the transport as their own protocol for teaching purposes.
  if (step.id === 'tls') return 'TLS'
  if (step.id === 'tcp') return 'TCP'
  // HTTP-focused steps are colored as HTTP (even though it rides over TCP/TLS).
  if (
    step.id === 'http_request' ||
    step.id === 'load_balancer' ||
    step.id === 'security' ||
    step.id === 'web_server' ||
    step.id === 'app_server' ||
    step.id === 'database' ||
    step.id === 'response'
  ) {
    return 'HTTP'
  }
  return edge.protocol
}

function isDnsFailureBlocked(step: FlowStep, failureMode: FailureMode, edgeId: FlowEdge['id']): boolean {
  if (failureMode !== 'dns_failure') return false
  if (step.id !== 'dns') return false
  // Simulate a resolver failure (timeout / SERVFAIL): block before root recursion.
  return edgeId === 'resolver_root' || edgeId === 'os_resolver'
}

function edgeLabel(step: FlowStep, edge: FlowEdge, failureMode: FailureMode): string | null {
  if (failureMode === 'dns_failure' && step.id === 'dns' && (edge.id === 'os_resolver' || edge.id === 'resolver_root')) {
    return 'DNS timeout / SERVFAIL'
  }

  switch (step.id) {
    case 'user_action':
      if (edge.id === 'browser_os') return 'Cache + HSTS check'
      return null
    case 'dns':
      if (edge.id === 'os_resolver') return 'DNS query'
      if (edge.id === 'resolver_root' || edge.id === 'root_tld' || edge.id === 'tld_auth') return 'Recursive lookup'
      if (edge.id === 'resolver_browser') return 'DNS answer (A/AAAA)'
      return null
    case 'tcp':
      if (edge.protocol === 'TCP') return 'SYN · SYN-ACK · ACK'
      return null
    case 'tls':
      if (edge.protocol === 'TCP') return 'ClientHello · ServerHello · Cert'
      return null
    case 'http_request':
      return 'GET /  (HTTPS)'
    case 'load_balancer':
      return 'Route → healthy backend'
    case 'security':
      return 'WAF inspect / allow'
    case 'web_server':
      return 'Static or proxy'
    case 'app_server':
      return 'Execute handler'
    case 'database':
      if (edge.id === 'app_cache') return 'Cache lookup'
      if (edge.id === 'cache_db') return 'DB query'
      if (edge.id === 'db_primary_replica') return 'Replicate'
      return null
    case 'response':
      return '200 OK + HTML'
    case 'return_path':
      return 'Segments + reassembly'
    case 'rendering':
      if (edge.id === 'browser_render') return 'DOM → CSSOM → paint'
      return null
    default:
      return null
  }
}

type LabelPlacement = { t: number; n: number; dx?: number; dy?: number }

function labelPlacement(step: FlowStep, edge: FlowEdge): LabelPlacement {
  // Hand-tuned placements for the DNS cluster (prevents overlaps near Root/TLD/Auth).
  if (step.id === 'dns') {
    switch (edge.id) {
      case 'os_resolver':
        return { t: 0.60, n: 18 }
      case 'resolver_root':
        return { t: 0.52, n: -20 }
      case 'root_tld':
        return { t: 0.46, n: -18, dx: 10 }
      case 'tld_auth':
        return { t: 0.62, n: 20, dx: 10 }
      case 'resolver_browser':
        return { t: 0.28, n: -18 }
      default:
        return { t: 0.5, n: -16 }
    }
  }

  // Default: offset alternates so parallel-ish lines don’t stack labels.
  const flip = (edge.id.length % 2 === 0 ? 1 : -1) as 1 | -1
  return { t: 0.55, n: 16 * flip }
}

export function FlowStage({
  nodes,
  edges,
  protocolColors,
  step,
  failureMode,
  speed,
  canAnimate,
  onNodeClick,
}: Props) {
  const t = useRafTime(canAnimate)

  const nodesById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes])
  const activeEdges = useMemo(() => new Set(step.activeEdges), [step.activeEdges])
  const activeNodes = useMemo(() => new Set(step.activeNodes), [step.activeNodes])

  const edgePaths = useMemo(() => {
    return edges.map((e) => {
      const a = nodesById.get(e.from)!
      const b = nodesById.get(e.to)!
      const from = { x: a.x, y: a.y }
      const to = { x: b.x, y: b.y }
      return { edge: e, from, to, d: linePath(from, to) }
    })
  }, [edges, nodesById])

  const packetSeed = Math.floor((t * 1000) % 100000)
  const packetSpeed = Math.max(0.35, Math.min(2.25, speed))

  return (
    <div className="flowStage">
      <svg className="flowSvg" viewBox="0 0 1440 640" role="img" aria-label="Network flow diagram">
        <defs>
          <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          </pattern>

          <filter id="glow">
            <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(255,255,255,0.45)" />
          </marker>
        </defs>

        <rect x="0" y="0" width="1440" height="640" fill="url(#grid)" />

        {/* Edges: draw inactive first (very dim), then active on top (high contrast) */}
        {edgePaths
          .filter(({ edge }) => !activeEdges.has(edge.id))
          .map(({ edge, d }) => {
            const proto = edge.protocol
            return (
              <path
                key={edge.id}
                d={d}
                className="edge"
                stroke={protocolColors[proto]}
                strokeOpacity={0.06}
                strokeWidth={1}
                fill="none"
              />
            )
          })}

        {edgePaths
          .filter(({ edge }) => activeEdges.has(edge.id))
          .map(({ edge, d }) => {
            const blocked = isDnsFailureBlocked(step, failureMode, edge.id)
            const proto = stepColorForEdge(step, edge)
            const stroke = blocked ? '#EF4444' : protocolColors[proto]
            const opacity = blocked ? 0.9 : 0.96
            const width = blocked ? 3.2 : 3.6
            return (
              <path
                key={edge.id}
                d={d}
                className="edge active"
                stroke={stroke}
                strokeOpacity={opacity}
                strokeWidth={width}
                fill="none"
                markerEnd="url(#arrow)"
                filter="url(#glow)"
                strokeDasharray={blocked ? '7 6' : undefined}
              />
            )
          })}

        {/* Path labels (only for active edges) */}
        {edgePaths
          .filter(({ edge }) => activeEdges.has(edge.id))
          .map(({ edge, from, to }) => {
            const label = edgeLabel(step, edge, failureMode)
            if (!label) return null
            const blocked = isDnsFailureBlocked(step, failureMode, edge.id)
            const proto = stepColorForEdge(step, edge)
            const color = blocked ? '#EF4444' : protocolColors[proto]
            const place = labelPlacement(step, edge)
            const base = pointAlong(from, to, place.t)
            const n = normalOffset(from, to, place.n)
            const m = { x: base.x + n.x + (place.dx ?? 0), y: base.y + n.y + (place.dy ?? 0) }
            const padX = 9
            const w = Math.min(200, Math.max(110, label.length * 6.1))
            const h = 22
            return (
              <g key={`${edge.id}_label`} className="edgeLabel" transform={`translate(${m.x}, ${m.y})`}>
                <rect
                  className="bg"
                  x={-w / 2}
                  y={-h / 2}
                  width={w}
                  height={h}
                  rx={10}
                  ry={10}
                  opacity={0.98}
                />
                <rect
                  x={-w / 2}
                  y={-h / 2}
                  width={w}
                  height={h}
                  rx={10}
                  ry={10}
                  fill="transparent"
                  stroke={color}
                  strokeOpacity={0.55}
                  strokeWidth={1.3}
                />
                <text
                  x={0}
                  y={4}
                  textAnchor="middle"
                  style={{ fill: 'rgba(255,255,255,0.92)' }}
                >
                  {label}
                </text>
                {/* small color dot */}
                <circle cx={-w / 2 + padX} cy={0} r={4} fill={color} opacity={0.95} filter="url(#glow)" />
                <circle cx={-w / 2 + padX} cy={0} r={8} fill={color} opacity={0.12} />
              </g>
            )
          })}

        {/* Animated packets */}
        {canAnimate
          ? edgePaths
              .filter(({ edge }) => activeEdges.has(edge.id))
              .flatMap(({ edge, from, to }, idx) => {
                const blocked = isDnsFailureBlocked(step, failureMode, edge.id)
                if (blocked) return []

                const proto = stepColorForEdge(step, edge)
                const color = protocolColors[proto]
                const count = 3
                return Array.from({ length: count }).map((_, j) => {
                  const phase = (packetSeed * 0.0003 + idx * 0.19 + j * 0.33) % 1
                  const u = (phase + (t * 0.18 * packetSpeed)) % 1
                  const px = lerp(from.x, to.x, u)
                  const py = lerp(from.y, to.y, u)
                  const pktLabel =
                    step.id === 'tcp'
                      ? j === 0
                        ? 'SYN'
                        : j === 1
                          ? 'SYN-ACK'
                          : 'ACK'
                      : step.id === 'tls'
                        ? j === 0
                          ? 'ClientHello'
                          : j === 1
                            ? 'ServerHello'
                            : 'Keys'
                        : step.id === 'http_request'
                          ? 'GET /'
                          : step.id === 'response'
                            ? '200'
                            : null
                  return (
                    <g key={`${edge.id}_${j}`}>
                      <circle cx={px} cy={py} r={4.2} fill={color} opacity={0.92} filter="url(#glow)" />
                      <circle cx={px} cy={py} r={8.5} fill={color} opacity={0.12} />
                      {pktLabel ? (
                        <>
                          <rect
                            x={px + 8}
                            y={py - 12}
                            width={Math.max(34, pktLabel.length * 7 + 14)}
                            height={18}
                            rx={8}
                            ry={8}
                            fill="rgba(6,7,12,0.72)"
                            stroke={color}
                            strokeOpacity={0.45}
                          />
                          <text x={px + 8 + Math.max(34, pktLabel.length * 7 + 14) / 2} y={py + 1} textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.92)">
                            {pktLabel}
                          </text>
                        </>
                      ) : null}
                    </g>
                  )
                })
              })
          : null}

        {/* Nodes */}
        {nodes.map((n) => {
          const isActive = activeNodes.has(n.id)
          const isError = failureMode === 'dns_failure' && step.id === 'dns' && n.id === 'resolver'
          const iconColor = isError
            ? 'rgba(239, 68, 68, 0.95)'
            : isActive
              ? 'rgba(255, 255, 255, 0.92)'
              : 'rgba(255, 255, 255, 0.62)'
          return (
            <g
              key={n.id}
              className={`node ${isActive ? 'active' : ''} ${isError ? 'error' : ''}`}
              transform={`translate(${n.x}, ${n.y})`}
              onClick={() => onNodeClick(n.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onNodeClick(n.id)
              }}
              role="button"
              tabIndex={0}
              aria-label={`Node ${n.label}`}
            >
              <circle r="24" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)" strokeWidth="1.25" />
              <circle
                r="24"
                fill="transparent"
                stroke={isError ? '#EF4444' : isActive ? 'rgba(255,255,255,0.60)' : 'rgba(255,255,255,0.12)'}
                strokeWidth={isActive ? '2.2' : '1.2'}
                filter={isActive ? 'url(#glow)' : undefined}
              />

              <g className="nodeIcon" transform="translate(-12,-12)" style={{ color: iconColor }}>
                <svg width="24" height="24" viewBox="0 0 24 24">
                  <NodeIcon id={n.id} />
                </svg>
              </g>

              <text x="0" y="46" textAnchor="middle" className="nodeLabel">
                {n.label}
              </text>
              {n.subtitle ? (
                <text x="0" y="62" textAnchor="middle" className="nodeSubtitle">
                  {n.subtitle}
                </text>
              ) : null}
            </g>
          )
        })}
      </svg>

      <div className="stageHint">
        <div className="hintTitle">{step.title}</div>
        <div className="hintSub">
          Click a node to see details. DNS=blue · TCP=orange · TLS=green · HTTP=purple
          {failureMode === 'dns_failure' && step.id === 'dns' ? ' · DNS failure simulated' : ''}
        </div>
      </div>
    </div>
  )
}


