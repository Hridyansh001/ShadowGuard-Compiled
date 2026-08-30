import { Ban, AlertTriangle, CheckCircle } from 'lucide-react'

const VERDICT_CONFIG = {
  BLOCKED: { color: 'var(--blocked)', bg: 'var(--blocked-bg)', border: 'var(--blocked-border)', Icon: Ban },
  WARNING: { color: 'var(--warning)', bg: 'var(--warning-bg)', border: 'var(--warning-border)', Icon: AlertTriangle },
  SAFE: { color: 'var(--safe)', bg: 'var(--safe-bg)', border: 'var(--safe-border)', Icon: CheckCircle },
}

const FEED_SIZE = 6

export default function LiveFeed({ alerts }) {
  // Most recent first — assumes alerts are already ordered newest-first from the backend
  const recent = alerts.slice(0, FEED_SIZE)

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.liveRow}>
          <span style={styles.liveDot} />
          <span style={styles.title}>Live Detection Feed</span>
        </div>
      </div>

      <div style={styles.list}>
        {recent.length === 0 ? (
          <div style={styles.empty}>Waiting for activity…</div>
        ) : (
          recent.map((alert, i) => {
            const cfg = VERDICT_CONFIG[alert.verdict] || VERDICT_CONFIG.SAFE
            const { Icon } = cfg
            const time = new Date(alert.timestamp)
            const timeStr = isNaN(time.getTime()) ? '–' : time.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
            const label = (alert.topReasons && alert.topReasons[0]) || alert.mask || alert.text || 'Scan completed'

            return (
              <div key={alert.id || i} style={{ ...styles.row, animation: 'fadeIn 0.25s ease' }}>
                <span style={styles.time}>{timeStr}</span>
                <div style={{ ...styles.iconWrap, color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}` }}>
                  <Icon size={11} />
                </div>
                <span style={styles.label}>{label}</span>
              </div>
            )
          })
        )}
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
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '14px',
  },
  liveRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  liveDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    background: 'var(--safe)',
    boxShadow: '0 0 6px var(--safe)',
    animation: 'pulse 2s ease-in-out infinite',
    flexShrink: 0,
  },
  title: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  time: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
    width: '68px',
    flexShrink: 0,
  },
  iconWrap: {
    width: '22px',
    height: '22px',
    borderRadius: '5px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  label: {
    fontFamily: 'var(--mono)',
    fontSize: '11px',
    color: 'var(--text)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  empty: {
    fontFamily: 'var(--mono)',
    fontSize: '11px',
    color: 'var(--muted)',
    padding: '8px 0',
  },
}
