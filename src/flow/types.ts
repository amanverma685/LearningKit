export type Protocol = 'DNS' | 'TCP' | 'TLS' | 'HTTP'

export type FailureMode = 'none' | 'dns_failure'

export type NodeId =
  | 'browser'
  | 'os'
  | 'resolver'
  | 'root'
  | 'tld'
  | 'auth'
  | 'edge'
  | 'lb'
  | 'waf'
  | 'web'
  | 'app'
  | 'cache'
  | 'dbPrimary'
  | 'dbReplica'
  | 'render'

export type EdgeId =
  | 'browser_os'
  | 'os_resolver'
  | 'resolver_root'
  | 'root_tld'
  | 'tld_auth'
  | 'resolver_browser'
  | 'browser_edge'
  | 'edge_lb'
  | 'lb_waf'
  | 'waf_web'
  | 'web_app'
  | 'app_cache'
  | 'cache_db'
  | 'db_primary_replica'
  | 'web_browser'
  | 'browser_render'

export type StepId =
  | 'user_action'
  | 'dns'
  | 'tcp'
  | 'tls'
  | 'http_request'
  | 'load_balancer'
  | 'security'
  | 'web_server'
  | 'app_server'
  | 'database'
  | 'response'
  | 'return_path'
  | 'rendering'

export type FlowNode = {
  id: NodeId
  label: string
  subtitle?: string
  x: number
  y: number
  group: 'client' | 'dns' | 'edge' | 'server' | 'data' | 'browser'
}

export type FlowEdge = {
  id: EdgeId
  from: NodeId
  to: NodeId
  protocol: Protocol
}

export type StepLatency = { min: number; max: number }

export type StepData = {
  dns?: { query: string; response: string; notes?: string }
  tls?: { summary: string }
  http?: { request: string; response: string }
}

export type FlowStep = {
  id: StepId
  title: string
  summary: string
  what: string[]
  why: string[]
  data: StepData
  latencyMs: StepLatency
  durationMs: number
  protocols: Protocol[]
  activeNodes: NodeId[]
  activeEdges: EdgeId[]
  recommendedNextByNode: Partial<Record<NodeId, StepId>>
}


