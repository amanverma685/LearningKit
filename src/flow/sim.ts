import type { FlowStep, Protocol, StepId } from './types'

export type WireDirection = 'client->server' | 'server->client' | 'internal'

export type WireEvent = {
  id: string
  atMs: number
  protocol: Protocol | 'LOCAL'
  direction: WireDirection
  title: string
  payload?: string
}

function ev(
  id: string,
  atMs: number,
  protocol: WireEvent['protocol'],
  direction: WireDirection,
  title: string,
  payload?: string,
): WireEvent {
  return { id, atMs, protocol, direction, title, payload }
}

function tcpPayload(name: string): string {
  return `${name}\n(src_port=ephemeral → dst_port=443)\n(seq/ack simplified)`
}

function tlsPayload(name: string): string {
  if (name === 'ClientHello') {
    return [
      'ClientHello',
      'SNI: www.google.com',
      'ALPN: h2, http/1.1',
      'Cipher suites: (example)',
    ].join('\n')
  }
  if (name === 'ServerHello') {
    return ['ServerHello', 'ALPN: h2', 'Key share: (example)'].join('\n')
  }
  if (name === 'Certificate') {
    return ['Certificate', 'CN: *.google.com (example)', 'Issuer: trusted CA', 'Chain verified'].join('\n')
  }
  return `${name} (simplified)`
}

export function getWireEvents(step: FlowStep, failureMode: 'none' | 'dns_failure'): WireEvent[] {
  const s: StepId = step.id

  switch (s) {
    case 'user_action':
      return [
        ev('ua_cache', 80, 'LOCAL', 'internal', 'Check browser cache / service worker'),
        ev('ua_hsts', 220, 'LOCAL', 'internal', 'Check HSTS policy (force HTTPS)'),
        ev('ua_need_dns', 520, 'LOCAL', 'internal', 'Need IP for www.google.com → start DNS'),
      ]

    case 'dns': {
      const query = step.data.dns?.query ?? 'DNS query'
      const resp = step.data.dns?.response ?? 'DNS response'
      const fail = failureMode === 'dns_failure'
      return [
        ev('dns_query', 140, 'DNS', 'client->server', 'DNS Query: A/AAAA for www.google.com', query),
        ...(fail
          ? [ev('dns_fail', 900, 'DNS', 'server->client', 'DNS error: timeout / SERVFAIL', 'No IP returned')]
          : [ev('dns_answer', 880, 'DNS', 'server->client', 'DNS Answer: A/AAAA records', resp)]),
        ev('dns_cache', 1180, 'DNS', 'internal', 'Cache answer (respect TTL)'),
      ]
    }

    case 'tcp':
      return [
        ev('tcp_syn', 120, 'TCP', 'client->server', 'SYN', tcpPayload('SYN')),
        ev('tcp_synack', 420, 'TCP', 'server->client', 'SYN-ACK', tcpPayload('SYN-ACK')),
        ev('tcp_ack', 680, 'TCP', 'client->server', 'ACK', tcpPayload('ACK')),
        ev('tcp_est', 920, 'TCP', 'internal', 'TCP connection established'),
      ]

    case 'tls':
      return [
        ev('tls_ch', 120, 'TLS', 'client->server', 'ClientHello', tlsPayload('ClientHello')),
        ev('tls_sh', 480, 'TLS', 'server->client', 'ServerHello', tlsPayload('ServerHello')),
        ev('tls_cert', 680, 'TLS', 'server->client', 'Certificate', tlsPayload('Certificate')),
        ev('tls_keys', 980, 'TLS', 'internal', 'Derive session keys (forward secrecy)'),
        ev('tls_fin', 1180, 'TLS', 'client->server', 'Finished', tlsPayload('Finished')),
      ]

    case 'http_request': {
      const req = step.data.http?.request ?? 'GET /'
      return [
        ev('http_req', 120, 'HTTP', 'client->server', 'HTTP request (encrypted in TLS)', req),
        ev('http_srv', 620, 'HTTP', 'internal', 'Edge/LB/Web route request'),
      ]
    }

    case 'load_balancer':
      return [
        ev('lb_route', 160, 'HTTP', 'internal', 'Choose healthy backend (policy: least-connections/rr)'),
        ev('lb_fwd', 420, 'HTTP', 'client->server', 'Forward request to web tier'),
      ]

    case 'security':
      return [
        ev('waf_scan', 140, 'HTTP', 'internal', 'WAF checks: signatures/rate/bot'),
        ev('waf_allow', 520, 'HTTP', 'internal', 'Allow request to web server'),
      ]

    case 'web_server':
      return [
        ev('web_static', 160, 'HTTP', 'internal', 'Serve static or reverse-proxy to app'),
        ev('web_proxy', 520, 'HTTP', 'client->server', 'Proxy request to app server'),
      ]

    case 'app_server':
      return [
        ev('app_route', 160, 'HTTP', 'internal', 'Route to handler / execute business logic'),
        ev('app_cache', 520, 'HTTP', 'internal', 'Check cache for data'),
      ]

    case 'database':
      return [
        ev('db_cache', 160, 'HTTP', 'internal', 'Cache hit? (fast path)'),
        ev('db_query', 520, 'HTTP', 'client->server', 'DB query (miss path)', 'SELECT ... (example)'),
        ev('db_resp', 920, 'HTTP', 'server->client', 'DB result', '{ rows: [...] } (example)'),
        ev('db_repl', 1180, 'HTTP', 'internal', 'Replication (primary → replica)'),
      ]

    case 'response': {
      const resp = step.data.http?.response ?? '200 OK'
      return [
        ev('resp_headers', 180, 'HTTP', 'server->client', 'HTTP response headers', resp),
        ev('resp_body', 520, 'HTTP', 'server->client', 'HTML (compressed: br/gzip)', '<html>…</html> (snippet)'),
      ]
    }

    case 'return_path':
      return [
        ev('ret_segments', 180, 'TCP', 'internal', 'Segment → reassemble (ordered bytes)'),
        ev('ret_retx', 760, 'TCP', 'internal', 'Retransmit if loss detected (concept)'),
      ]

    case 'rendering':
      return [
        ev('rend_dom', 180, 'LOCAL', 'internal', 'Parse HTML → DOM'),
        ev('rend_css', 520, 'LOCAL', 'internal', 'Parse CSS → CSSOM'),
        ev('rend_layout', 820, 'LOCAL', 'internal', 'Layout → paint → composite'),
        ev('rend_js', 1180, 'LOCAL', 'internal', 'Execute JS (may trigger more fetches)'),
      ]

    default:
      return []
  }
}


