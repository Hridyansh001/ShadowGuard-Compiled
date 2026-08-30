import { Flame, Ban, AlertTriangle, CheckCircle } from 'lucide-react'

const VERDICT_ICON = { BLOCKED: Ban, WARNING: AlertTriangle, SAFE: CheckCircle }

function scoreColor(score) {
  if (score >= 75) return 'var(--blocked)'
  if (score >= 40) return 'var(--warning)'
  return 'var(--safe)'
}

function timeAgo(timestamp) {
  const t = new Date(timestamp).getTime()
  if (isNaN(t)) return '–'
  const diffMin = Math.max(0, Math.round((Date.now() - t) / 60000))
  if (diffMin < 1) return 'just now'
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.round(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  return `${Math.round(diffHr / 24)}d ago`
}

export default function TopRisksPanel({ alerts }) {
  const top = [...alerts]
    .filter((a) => typeof a.riskScore === 'number')
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 5)

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.title}>Highest Risk Events</span>
        <Flame size={13} color="var(--blocked)" />
      </div>

      {top.length === 0 ? (
        <div style={styles.empty}>No scored events yet.</div>
      ) : (
        <div style={styles.list}>
          {top.map((a, i) => {
            const Icon = VERDICT_ICON[a.verdict] || CheckCircle
            const color = scoreColor(a.riskScore)
            const label = a.mask || a.text || 'Scan event'
            return (
              <div key={a.id || i} style={styles.row}>
                <span style={styles.rank}>{i + 1}</span>
                <Icon size={13} color={color} style={{ flexShrink: 0 }} />
                <span style={styles.label}>{label}</span>
                <span style={styles.time}>{timeAgo(a.timestamp)}</span>
                <div style={{ ...styles.scorePill, color, borderColor: color }}>
                  {a.riskScore}
                </div>
              </div>
            )
          })}
        </div>
      )}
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
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '14px',
  },
  title: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  empty: {
    fontFamily: 'var(--mono)',
    fontSize: '11px',
    color: 'var(--muted)',
    padding: '12px 0',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px 6px',
    borderRadius: '8px',
    transition: 'background 0.15s ease',
  },
  rank: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
    width: '12px',
    flexShrink: 0,
  },
  label: {
    flex: 1,
    minWidth: 0,
    fontFamily: 'var(--mono)',
    fontSize: '11px',
    color: 'var(--text)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  time: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
    flexShrink: 0,
  },
  scorePill: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    fontWeight: '700',
    border: '1px solid',
    borderRadius: '5px',
    padding: '2px 7px',
    flexShrink: 0,
  },
}
