import { useEffect, useRef, useState } from 'react'

export function useRafTime(enabled: boolean): number {
  const [t, setT] = useState(0)
  const startRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    if (!enabled) return

    const tick = (now: number) => {
      if (startRef.current == null) startRef.current = now
      setT((now - startRef.current) / 1000)
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      startRef.current = null
    }
  }, [enabled])

  return t
}


