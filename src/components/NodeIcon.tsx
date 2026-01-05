import type { NodeId } from '../flow/types'

type Props = {
  id: NodeId
}

// Simple, crisp inline SVG icons (stroke-based) rendered inside the main SVG.
// Uses currentColor for stroke, so parent can control active/inactive/error styling.
export function NodeIcon({ id }: Props) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }

  switch (id) {
    case 'browser':
      return (
        <g {...common}>
          <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
          <path d="M3.5 8h17" />
          <path d="M7 15h10" />
        </g>
      )

    case 'os':
      return (
        <g {...common}>
          <rect x="7" y="7" width="10" height="10" rx="2" />
          <path d="M9 4v3M12 4v3M15 4v3" />
          <path d="M9 17v3M12 17v3M15 17v3" />
          <path d="M4 9h3M4 12h3M4 15h3" />
          <path d="M17 9h3M17 12h3M17 15h3" />
        </g>
      )

    case 'resolver':
      return (
        <g {...common}>
          <circle cx="6.5" cy="12" r="2.3" />
          <circle cx="17.5" cy="7.5" r="2.3" />
          <circle cx="17.5" cy="16.5" r="2.3" />
          <path d="M8.7 11.1l6.2-2.7" />
          <path d="M8.7 12.9l6.2 2.7" />
        </g>
      )

    case 'root':
      return (
        <g {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17" />
          <path d="M12 3.5c2.8 3 2.8 14 0 17" />
          <path d="M12 3.5c-2.8 3-2.8 14 0 17" />
        </g>
      )

    case 'tld':
      return (
        <g {...common}>
          <path d="M6 7h12v4l-6 6-6-6z" />
          <path d="M9.2 10h.01" />
          <path d="M11.8 10h.01" />
          <path d="M14.4 10h.01" />
        </g>
      )

    case 'auth':
      return (
        <g {...common}>
          <path d="M9 11a3 3 0 1 1 5.8 1" />
          <path d="M12 12v6" />
          <path d="M10.5 18h3" />
          <path d="M8 11v-1a4 4 0 0 1 8 0v1" />
        </g>
      )

    case 'edge':
      return (
        <g {...common}>
          <path d="M7.5 16.5a5.5 5.5 0 0 1 .7-10.9A6.2 6.2 0 0 1 20 10.2a3.9 3.9 0 0 1-1.2 7.6H8.2" />
          <path d="M9 16l3-3 3 3" />
          <path d="M12 13v7" />
        </g>
      )

    case 'lb':
      return (
        <g {...common}>
          <path d="M7 7h4v4H7z" />
          <path d="M13 7h4v4h-4z" />
          <path d="M10 13h4v4h-4z" />
          <path d="M9 11v2" />
          <path d="M15 11v2" />
          <path d="M12 13V11" />
        </g>
      )

    case 'waf':
      return (
        <g {...common}>
          <path d="M12 3.8l7 3v6.2c0 4.4-3 7.7-7 9.2-4-1.5-7-4.8-7-9.2V6.8z" />
          <path d="M9 12l2 2 4-5" />
        </g>
      )

    case 'web':
      return (
        <g {...common}>
          <rect x="6" y="6" width="12" height="6" rx="1.5" />
          <rect x="6" y="12" width="12" height="6" rx="1.5" />
          <path d="M8.5 9h.01" />
          <path d="M8.5 15h.01" />
          <path d="M11 9h6" />
          <path d="M11 15h6" />
        </g>
      )

    case 'app':
      return (
        <g {...common}>
          <path d="M9 8l-4 4 4 4" />
          <path d="M15 8l4 4-4 4" />
          <path d="M11 17l2-10" />
        </g>
      )

    case 'cache':
      return (
        <g {...common}>
          <path d="M7 9h10" />
          <path d="M7 13h10" />
          <path d="M7 17h10" />
          <path d="M10 6h4" />
          <path d="M12 10v8" />
        </g>
      )

    case 'dbPrimary':
    case 'dbReplica':
      return (
        <g {...common}>
          <ellipse cx="12" cy="6.8" rx="6.5" ry="2.6" />
          <path d="M5.5 6.8v9.6c0 1.4 2.9 2.6 6.5 2.6s6.5-1.2 6.5-2.6V6.8" />
          <path d="M5.5 11.2c0 1.4 2.9 2.6 6.5 2.6s6.5-1.2 6.5-2.6" />
        </g>
      )

    case 'render':
      return (
        <g {...common}>
          <rect x="5" y="6" width="14" height="10" rx="2" />
          <path d="M9 20h6" />
          <path d="M12 16v4" />
          <path d="M8 9h8" />
        </g>
      )

    default:
      return null
  }
}


