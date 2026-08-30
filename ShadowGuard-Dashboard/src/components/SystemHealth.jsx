import { CheckCircle, XCircle } from 'lucide-react'

// NOTE: "Backend" reflects the real connection state from useAlerts (error/syncTime).
// "Database", "OCR", and "Extension" are static placeholders — wire these up to real
// health checks once the backend exposes an endpoint for them (e.g. /actuator/health).
export default function SystemHealth({ hasError, syncTime }) {
  const items = [
    { label: 'Backend', online: !hasError && syncTime !== '–' },
    { label: 'Database', online: !hasError, placeholder: true },
    { label: 'OCR', online: true, placeholder: true },
    { label: 'Extension', online: true, placeholder: true },
  ]

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.title}>System Health</span>
      </div>
      <div style={styles.grid}>
        {items.map((item) => (
          <div key={item.label} style={styles.item}>
            {item.online ? (
              <CheckCircle size={13} color="var(--safe)" />
            ) : (
              <XCircle size={13} color="var(--blocked)" />
            )}
            <span style={styles.label}>{item.label}</span>
            <span style={{ ...styles.status, color: item.online ? 'var(--safe)' : 'var(--blocked)' }}>
              {item.online ? 'Online' : 'Offline'}
            </span>
          </div>
        ))}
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
    marginBottom: '14px',
  },
  title: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '10px',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    background: 'var(--bg3)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    padding: '9px 11px',
  },
  label: {
    fontFamily: 'var(--mono)',
    fontSize: '11px',
    color: 'var(--text)',
    flex: 1,
  },
  status: {
    fontFamily: 'var(--mono)',
    fontSize: '9px',
    fontWeight: '700',
    letterSpacing: '0.04em',
  },
}
