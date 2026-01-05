import { useEffect, useState } from 'react'

export function usePrefersReducedMotion(): boolean {
  const [prefers, setPrefers] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mql) return

    const onChange = () => setPrefers(Boolean(mql.matches))
    onChange()

    // Safari < 14
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const legacy = mql as any
    if (typeof legacy.addEventListener === 'function') {
      legacy.addEventListener('change', onChange)
      return () => legacy.removeEventListener('change', onChange)
    }
    legacy.addListener(onChange)
    return () => legacy.removeListener(onChange)
  }, [])

  return prefers
}


