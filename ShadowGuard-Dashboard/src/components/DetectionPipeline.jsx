import { useEffect, useRef, useState } from 'react'
import { Download, ScanLine, BrainCircuit, Tags, ShieldCheck, Ban, AlertTriangle } from 'lucide-react'

const STAGES = [
  { key: 'ingest',   label: 'Ingest',   Icon: Download },
  { key: 'scan',     label: 'Scan',     Icon: ScanLine },
  { key: 'analyze',  label: 'Analyze',  Icon: BrainCircuit },
  { key: 'classify', label: 'Classify', Icon: Tags },
  { key: 'verdict',  label: 'Verdict',  Icon: ShieldCheck },
]

const VERDICT_COLOR = {
  BLOCKED: 'var(--blocked)',
  WARNING: 'var(--warning)',
  SAFE: 'var(--safe)',
}

// NOTE: The backend doesn't expose real per-stage pipeline telemetry, so this
// animates a representative ingest -> scan -> analyze -> classify -> verdict
// flow: it cycles through the stages while a fetch is in flight, then settles
// on "Verdict" colored by the most recent alert once a result lands.
export default function DetectionPipeline({ alerts, loading }) {
  const [active, setActive] = useState(0)
  const [pulseKey, setPulseKey] = useState(0)
  const cycleRef = useRef(null)
  const prevAlertId = useRef(null)

  useEffect(() => {
    if (loading) {
      let i = 0
      setActive(0)
      cycleRef.current = setInterval(() => {
        i = (i + 1) % STAGES.length
        setActive(i)
      }, 420)
      return () => clearInterval(cycleRef.current)
    }
    // Settle on verdict once loading finishes
    setActive(STAGES.length - 1)
  }, [loading])

  // Re-trigger a quick pulse sweep whenever a new alert arrives
  useEffect(() => {
    const latest = alerts[0]
    const latestId = latest ? (latest.id || latest.timestamp) : null
    if (latestId && latestId !== prevAlertId.current) {
      prevAlertId.current = latestId
      setPulseKey((k) => k + 1)
      let i = 0
      const t = setInterval(() => {
        setActive(i)
        i += 1
        if (i >= STAGES.length) clearInterval(t)
      }, 160)
      return () => clearInterval(t)
    }
  }, [alerts])

  const latestVerdict = alerts[0]?.verdict
  const verdictColor = VERDICT_COLOR[latestVerdict] || 'var(--muted)'

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.title}>Detection Pipeline</span>
        <span style={{ ...styles.statusPill, color: loading ? 'var(--accent)' : verdictColor, borderColor: loading ? 'var(--accent)' : 'var(--border2)' }}>
          {loading ? 'Processing' : latestVerdict ? latestVerdict : 'Idle'}
        </span>
      </div>

      <div style={styles.track} key={pulseKey}>
        {STAGES.map((stage, i) => {
          const isActive = i === active
          const isDone = i < active || (!loading && i <= active)
          const color = isActive ? (i === STAGES.length - 1 && !loading ? verdictColor : 'var(--accent)') : isDone ? 'var(--text)' : 'var(--muted)'
          const { Icon } = stage

          return (
            <div style={styles.stageWrap} key={stage.key}>
              <div style={styles.nodeCol}>
                <div
                  style={{
                    ...styles.node,
                    borderColor: isActive ? color : 'var(--border2)',
                    color,
                    background: isActive ? 'var(--bg3)' : 'var(--bg2)',
                    boxShadow: isActive ? `0 0 0 4px color-mix(in srgb, ${color} 15%, transparent)` : 'none',
                    transform: isActive ? 'scale(1.08)' : 'scale(1)',
                  }}
                >
                  <Icon size={14} />
                </div>
                <span style={{ ...styles.stageLabel, color: isActive ? 'var(--text)' : 'var(--muted)' }}>
                  {stage.label}
                </span>
              </div>

              {i < STAGES.length - 1 && (
                <svg width="100%" height="8" style={styles.connector} viewBox="0 0 60 8" preserveAspectRatio="none">
                  <line x1="0" y1="4" x2="60" y2="4" stroke="var(--border)" strokeWidth="2" />
                  <line
                    x1="0" y1="4" x2="60" y2="4"
                    stroke={i < active ? 'var(--accent)' : 'transparent'}
                    strokeWidth="2"
                    strokeDasharray="6 6"
                    style={{ animation: i === active - 1 || i < active ? 'flowDash 0.6s linear infinite' : 'none' }}
                  />
                </svg>
              )}
            </div>
          )
        })}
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
    marginBottom: '24px',
    animation: 'fadeIn 0.3s ease',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '18px',
  },
  title: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  statusPill: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    fontWeight: '700',
    letterSpacing: '0.05em',
    padding: '3px 9px',
    borderRadius: '20px',
    border: '1px solid var(--border2)',
    textTransform: 'uppercase',
  },
  track: {
    display: 'flex',
    alignItems: 'flex-start',
    width: '100%',
  },
  stageWrap: {
    display: 'flex',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  nodeCol: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    flexShrink: 0,
  },
  node: {
    width: '34px',
    height: '34px',
    borderRadius: '10px',
    border: '1.5px solid',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.25s ease',
  },
  stageLabel: {
    fontFamily: 'var(--mono)',
    fontSize: '9px',
    letterSpacing: '0.05em',
    whiteSpace: 'nowrap',
  },
  connector: {
    flex: 1,
    margin: '0 4px',
    marginTop: '-24px',
    minWidth: '16px',
  },
}
