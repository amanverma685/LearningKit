import type { NodeId, StepId } from './types'

export type NodeDetails = {
  title: string
  subtitle?: string
  purpose: string
  whatItDoes: string[]
  whyItMatters: string[]
  relatedSteps: StepId[]
}

export const NODE_DETAILS: Record<NodeId, NodeDetails> = {
  browser: {
    title: 'Browser',
    subtitle: 'User agent (Chrome/Firefox/etc.)',
    purpose: 'Turns a URL into network requests and finally into pixels on your screen.',
    whatItDoes: [
      'Parses and normalizes the URL (scheme/host/path).',
      'Checks caches, HSTS, and policies.',
      'Initiates DNS/TCP/TLS/HTTP and streams the response.',
    ],
    whyItMatters: ['It orchestrates the entire client-side flow and rendering pipeline.'],
    relatedSteps: ['user_action', 'dns', 'tcp', 'tls', 'http_request', 'response', 'return_path', 'rendering'],
  },
  os: {
    title: 'OS / Cache',
    subtitle: 'DNS cache + HSTS + socket layer',
    purpose: 'Provides system networking, caching, and TLS certificate trust store.',
    whatItDoes: ['Provides DNS resolver settings and local DNS cache.', 'Manages sockets and TCP stack.', 'Provides trusted CA store (platform dependent).'],
    whyItMatters: ['A warm cache and local networking stack can dramatically reduce latency.'],
    relatedSteps: ['user_action', 'dns', 'tcp', 'tls'],
  },
  resolver: {
    title: 'Recursive Resolver',
    subtitle: 'ISP/Public resolver',
    purpose: 'Finds the IP for a hostname by querying DNS servers on your behalf (and caching results).',
    whatItDoes: ['Checks its cache (TTL).', 'If needed, queries Root → TLD → Authoritative.', 'Returns A/AAAA records to the client.'],
    whyItMatters: ['Resolvers are the “workhorse” of DNS and are a major factor in page load time.'],
    relatedSteps: ['dns'],
  },
  root: {
    title: 'Root DNS',
    subtitle: 'DNS root zone',
    purpose: 'Directs resolvers to the correct TLD servers (e.g., .com).',
    whatItDoes: ['Returns a referral to the TLD nameservers.', 'Does not know the final IP for www.google.com.'],
    whyItMatters: ['It’s the first step in the public DNS hierarchy for cache misses.'],
    relatedSteps: ['dns'],
  },
  tld: {
    title: 'TLD DNS',
    subtitle: '.com',
    purpose: 'Directs resolvers to the authoritative DNS for a domain (e.g., google.com).',
    whatItDoes: ['Returns which authoritative nameservers know about google.com.', 'Provides referrals (not the final website content).'],
    whyItMatters: ['It enables scalable delegation of the DNS namespace.'],
    relatedSteps: ['dns'],
  },
  auth: {
    title: 'Authoritative DNS',
    subtitle: 'google.com',
    purpose: 'The source of truth for DNS records for a domain.',
    whatItDoes: ['Returns A/AAAA/CNAME records and TTL.', 'Often returns multiple IPs (geo/anycast/load).'],
    whyItMatters: ['This is where the “real” answer for www.google.com comes from.'],
    relatedSteps: ['dns'],
  },
  edge: {
    title: 'Edge / CDN POP',
    subtitle: 'Anycast edge',
    purpose: 'Terminates traffic close to the user and may serve cached content.',
    whatItDoes: ['Routes you to a nearby point-of-presence.', 'May cache content and reduce origin load.', 'Forwards to load balancer/origin when needed.'],
    whyItMatters: ['Reduces latency and improves reliability at global scale.'],
    relatedSteps: ['tcp', 'tls', 'http_request', 'load_balancer', 'response', 'return_path'],
  },
  lb: {
    title: 'Load Balancer',
    subtitle: 'L4/L7',
    purpose: 'Distributes requests across healthy backends.',
    whatItDoes: ['Health checks backends.', 'Applies routing rules/policies.', 'Balances load for scale and availability.'],
    whyItMatters: ['Prevents single-server bottlenecks and improves uptime.'],
    relatedSteps: ['load_balancer', 'http_request'],
  },
  waf: {
    title: 'WAF / DDoS Layer',
    subtitle: 'Security',
    purpose: 'Protects apps from attacks and abuse.',
    whatItDoes: ['Rate limits / bot detection.', 'Blocks known exploit patterns.', 'Applies security policies before origin.'],
    whyItMatters: ['Keeps the service available and reduces risk.'],
    relatedSteps: ['security', 'http_request'],
  },
  web: {
    title: 'Web Server',
    subtitle: 'Static + reverse proxy',
    purpose: 'Efficiently serves static assets and proxies dynamic requests to the app layer.',
    whatItDoes: ['Serves static files.', 'Adds compression/caching headers.', 'Reverse proxies to app server.'],
    whyItMatters: ['Optimized for concurrency and static delivery.'],
    relatedSteps: ['web_server', 'response'],
  },
  app: {
    title: 'Application Server',
    subtitle: 'Business logic',
    purpose: 'Runs the code that generates dynamic responses.',
    whatItDoes: ['Routes request to handler.', 'Runs auth/business logic.', 'Calls cache/DB/services.'],
    whyItMatters: ['This is where “the app” lives.'],
    relatedSteps: ['app_server', 'database', 'response'],
  },
  cache: {
    title: 'Cache',
    subtitle: 'CDN/Redis',
    purpose: 'Stores hot data to avoid slow recomputation/DB hits.',
    whatItDoes: ['Cache lookup (hit/miss).', 'Stores computed results.', 'Reduces DB pressure.'],
    whyItMatters: ['Big latency wins and scalability.'],
    relatedSteps: ['database'],
  },
  dbPrimary: {
    title: 'DB Primary',
    subtitle: 'Writes',
    purpose: 'Primary source for persistent data mutations.',
    whatItDoes: ['Handles writes/transactions.', 'Replicates changes to replicas.'],
    whyItMatters: ['Ensures correctness and durability for writes.'],
    relatedSteps: ['database'],
  },
  dbReplica: {
    title: 'DB Replica',
    subtitle: 'Reads',
    purpose: 'Read-scaled copy of primary data.',
    whatItDoes: ['Serves read queries.', 'Applies replication stream from primary (may lag).'],
    whyItMatters: ['Scales reads and improves availability.'],
    relatedSteps: ['database'],
  },
  render: {
    title: 'Renderer',
    subtitle: 'DOM/CSSOM → pixels',
    purpose: 'Converts HTML/CSS/JS into a rendered page.',
    whatItDoes: ['Builds DOM and CSSOM.', 'Performs layout/paint/composite.', 'Runs JS (may trigger more fetches).'],
    whyItMatters: ['This is where the user actually sees the page.'],
    relatedSteps: ['rendering'],
  },
}


