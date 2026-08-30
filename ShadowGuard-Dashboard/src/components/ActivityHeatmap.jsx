import { Activity } from 'lucide-react'

function buildHourBuckets(alerts) {
  const buckets = Array.from({ length: 24 }, () => ({ total: 0, blocked: 0 }))
  alerts.forEach((a) => {
    const t = new Date(a.timestamp)
    if (isNaN(t.getTime())) return
    const h = t.getHours()
    buckets[h].total += 1
    if (a.verdict === 'BLOCKED') buckets[h].blocked += 1
  })
  return buckets
}

function intensity(count, max) {
  if (!max || !count) return 0
  return Math.max(0.12, count / max)
}

export default function ActivityHeatmap({ alerts }) {
  const buckets = buildHourBuckets(alerts)
  const max = Math.max(1, ...buckets.map((b) => b.total))
  const busiestHour = buckets.reduce((best, b, i) => (b.total > buckets[best].total ? i : best), 0)

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.title}>Activity by Hour</span>
        <span style={styles.subtitle}>
          <Activity size={11} />
          Peak {String(busiestHour).padStart(2, '0')}:00
        </span>
      </div>

      <div style={styles.grid}>
        {buckets.map((b, h) => {
          const t = intensity(b.total, max)
          const hasBlocked = b.blocked > 0
          const bg = hasBlocked
            ? `color-mix(in srgb, var(--blocked) ${Math.round(t * 85)}%, var(--bg3))`
            : `color-mix(in srgb, var(--accent) ${Math.round(t * 70)}%, var(--bg3))`
          return (
            <div
              key={h}
              title={`${String(h).padStart(2, '0')}:00 — ${b.total} scan${b.total === 1 ? '' : 's'}${b.blocked ? `, ${b.blocked} blocked` : ''}`}
              style={{
                ...styles.cell,
                background: b.total ? bg : 'var(--bg3)',
                border: `1px solid ${b.total ? 'transparent' : 'var(--border)'}`,
              }}
            />
          )
        })}
      </div>

      <div style={styles.axisRow}>
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>23:00</span>
      </div>

      <div style={styles.legend}>
        <span style={styles.legendLabel}>Less</span>
        <div style={styles.legendSwatches}>
          {[0.15, 0.35, 0.55, 0.75, 1].map((t) => (
            <div key={t} style={{ ...styles.legendCell, background: `color-mix(in srgb, var(--accent) ${Math.round(t * 70)}%, var(--bg3))` }} />
          ))}
        </div>
        <span style={styles.legendLabel}>More</span>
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
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
  },
  title: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
  },
  subtitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--accent)',
    fontWeight: '700',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(24, minmax(0, 1fr))',
    gap: '2px',
  },
  cell: {
    aspectRatio: '1',
    borderRadius: '3px',
    transition: 'transform 0.15s ease',
  },
  axisRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '8px',
    fontFamily: 'var(--mono)',
    fontSize: '9px',
    color: 'var(--muted)',
  },
  legend: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '6px',
    marginTop: '14px',
  },
  legendLabel: {
    fontFamily: 'var(--mono)',
    fontSize: '9px',
    color: 'var(--muted)',
  },
  legendSwatches: {
    display: 'flex',
    gap: '3px',
  },
  legendCell: {
    width: '10px',
    height: '10px',
    borderRadius: '2px',
  },
}
