import { useEffect, useState } from 'react'

// Weighted risk score: blocked counts hardest, warnings half, safe counts zero.
// This is a heuristic client-side rollup, not a value from the backend.
function computeScore(stats) {
  if (!stats.total) return 0
  const raw = (stats.blocked * 100 + stats.warning * 45) / stats.total
  return Math.max(0, Math.min(100, Math.round(raw)))
}

function levelFor(score) {
  if (score >= 70) return { label: 'Critical', color: 'var(--blocked)' }
  if (score >= 40) return { label: 'Elevated', color: 'var(--warning)' }
  if (score >= 15) return { label: 'Moderate', color: 'var(--accent)' }
  return { label: 'Low', color: 'var(--safe)' }
}

const RADIUS = 74
const CIRC = Math.PI * RADIUS // semicircle arc length

export default function RiskGauge({ stats }) {
  const target = computeScore(stats)
  const [animated, setAnimated] = useState(0)
  const { label, color } = levelFor(target)

  // Animate the needle/arc toward the new score whenever stats change
  useEffect(() => {
    let raf
    const start = animated
    const startTime = performance.now()
    const duration = 600

    function tick(now) {
      const t = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setAnimated(Math.round(start + (target - start) * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])

  const offset = CIRC - (animated / 100) * CIRC
  const needleAngle = -90 + (animated / 100) * 180

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.title}>Risk Level</span>
        <span style={{ ...styles.badge, color, borderColor: color }}>{label}</span>
      </div>

      <div style={styles.gaugeWrap}>
        <svg width="180" height="100" viewBox="0 0 180 100">
          {/* Track */}
          <path
            d="M 13 97 A 74 74 0 0 1 167 97"
            fill="none"
            stroke="var(--border)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Zone ticks (subtle) */}
          <path
            d="M 13 97 A 74 74 0 0 1 167 97"
            fill="none"
            stroke="url(#riskGradient)"
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0.18"
          />
          {/* Animated progress arc */}
          <path
            d="M 13 97 A 74 74 0 0 1 167 97"
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={offset}
            style={{ transition: 'stroke 0.3s ease' }}
          />
          {/* Needle */}
          <g style={{ transformOrigin: '90px 97px', transform: `rotate(${needleAngle}deg)`, transition: 'transform 0.1s linear' }}>
            <line x1="90" y1="97" x2="90" y2="34" stroke="var(--text)" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="90" cy="97" r="5" fill="var(--text)" />
          </g>

          <defs>
            <linearGradient id="riskGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--safe)" />
              <stop offset="45%" stopColor="var(--accent)" />
              <stop offset="70%" stopColor="var(--warning)" />
              <stop offset="100%" stopColor="var(--blocked)" />
            </linearGradient>
          </defs>
        </svg>

        <div style={styles.scoreLabel}>
          <span style={{ ...styles.scoreValue, color }}>{animated}</span>
          <span style={styles.scoreOutOf}>/ 100</span>
        </div>
      </div>

      <div style={styles.footRow}>
        <span style={styles.footItem}><b style={{ color: 'var(--blocked)' }}>{stats.blocked}</b> blocked</span>
        <span style={styles.footItem}><b style={{ color: 'var(--warning)' }}>{stats.warning}</b> warned</span>
        <span style={styles.footItem}><b style={{ color: 'var(--safe)' }}>{stats.safe}</b> safe</span>
      </div>
    </div>
  )
}

const styles = {
  card: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: '14px',
    padding: '18px 20px',
    animation: 'fadeIn 0.3s ease',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '4px',
  },
  title: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  badge: {
    fontFamily: 'var(--mono)',
    fontSize: '9px',
    fontWeight: '700',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    padding: '2px 8px',
    borderRadius: '20px',
    border: '1px solid',
  },
  gaugeWrap: {
    position: 'relative',
    display: 'flex',
    justifyContent: 'center',
    marginTop: '4px',
  },
  scoreLabel: {
    position: 'absolute',
    bottom: '0',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    alignItems: 'baseline',
    gap: '3px',
  },
  scoreValue: {
    fontSize: '26px',
    fontWeight: '800',
    lineHeight: 1,
    fontFamily: 'var(--sans)',
  },
  scoreOutOf: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
  },
  footRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '10px',
    paddingTop: '10px',
    borderTop: '1px solid var(--border)',
  },
  footItem: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
  },
}
