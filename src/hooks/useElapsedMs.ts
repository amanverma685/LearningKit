import { useEffect, useRef, useState } from 'react'

export function useElapsedMs(enabled: boolean, speed: number): number {
  const [elapsed, setElapsed] = useState(0)
  const rafRef = useRef<number | null>(null)
  const lastRef = useRef<number | null>(null)

  useEffect(() => {
    if (!enabled) return

    const tick = (now: number) => {
      if (lastRef.current == null) lastRef.current = now
      const dt = now - lastRef.current
      lastRef.current = now
      setElapsed((e) => e + dt * Math.max(0.25, speed))
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      lastRef.current = null
    }
  }, [enabled, speed])

  return elapsed
}


