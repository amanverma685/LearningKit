import type { FailureMode } from '../flow/types'
import './Controls.css'

type Props = {
  isPlaying: boolean
  canAnimate: boolean
  speed: number
  failureMode: FailureMode
  onTogglePlay: () => void
  onPrev: () => void
  onNext: () => void
  onRestart: () => void
  onSpeed: (v: number) => void
  onFailureMode: (m: FailureMode) => void
}

export function Controls({
  isPlaying,
  canAnimate,
  speed,
  failureMode,
  onTogglePlay,
  onPrev,
  onNext,
  onRestart,
  onSpeed,
  onFailureMode,
}: Props) {
  return (
    <div className="controls">
      <div className="controlsLeft">
        <button className="btn" onClick={onRestart}>
          Restart
        </button>
        <button className="btn" onClick={onPrev} aria-label="Previous step">
          ◀
        </button>
        <button className="btn primary" onClick={onTogglePlay} aria-label="Play or pause">
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button className="btn" onClick={onNext} aria-label="Next step">
          ▶
        </button>
        {!canAnimate ? <div className="warn">Reduced motion enabled</div> : null}
      </div>

      <div className="controlsRight">
        <label className="field">
          <span>Speed</span>
          <input
            type="range"
            min={0.25}
            max={2}
            step={0.25}
            value={speed}
            onChange={(e) => onSpeed(Number(e.target.value))}
          />
          <span className="mono">{speed.toFixed(2)}x</span>
        </label>

        <label className="field">
          <span>Failure</span>
          <select value={failureMode} onChange={(e) => onFailureMode(e.target.value as FailureMode)}>
            <option value="none">None</option>
            <option value="dns_failure">DNS failure</option>
          </select>
        </label>
      </div>
    </div>
  )
}


