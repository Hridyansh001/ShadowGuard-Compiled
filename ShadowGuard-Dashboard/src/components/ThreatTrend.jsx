import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const DAYS_TO_SHOW = 7

function dayKey(date) {
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function buildTrendData(alerts) {
  // Build a map of the last N days, oldest first, all initialized to 0
  const buckets = {}
  const order = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (let i = DAYS_TO_SHOW - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = dayKey(d)
    buckets[key] = { day: key, blocked: 0, warning: 0, safe: 0 }
    order.push(key)
  }

  alerts.forEach((a) => {
    const t = new Date(a.timestamp)
    if (isNaN(t.getTime())) return
    const key = dayKey(t)
    if (!buckets[key]) return // outside the visible window
    if (a.verdict === 'BLOCKED') buckets[key].blocked += 1
    else if (a.verdict === 'WARNING') buckets[key].warning += 1
    else buckets[key].safe += 1
  })

  return order.map((k) => buckets[k])
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div style={styles.tooltip}>
      <div style={styles.tooltipLabel}>{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} style={styles.tooltipRow}>
          <div style={{ ...styles.tooltipDot, background: p.color }} />
          <span style={styles.tooltipName}>{p.name}</span>
          <span style={styles.tooltipValue}>{p.value}</span>
        </div>
      ))}
    </div>
  )
}

export default function ThreatTrend({ alerts }) {
  const data = buildTrendData(alerts)
  const totalThisWeek = data.reduce((sum, d) => sum + d.blocked + d.warning + d.safe, 0)

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.title}>Threat Trend</span>
        <span style={styles.count}>{totalThisWeek.toLocaleString()} last {DAYS_TO_SHOW}d</span>
      </div>

      <div style={styles.chartWrap}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="gradBlocked" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="gradWarning" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="gradSafe" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: 'var(--muted)', fontSize: 10, fontFamily: 'var(--mono)' }}
              axisLine={{ stroke: 'var(--border)' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: 'var(--muted)', fontSize: 10, fontFamily: 'var(--mono)' }}
              axisLine={false}
              tickLine={false}
              width={28}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="blocked" name="Blocked" stroke="#ef4444" strokeWidth={2} fill="url(#gradBlocked)" dot={{ r: 3, fill: '#ef4444' }} activeDot={{ r: 5 }} />
            <Area type="monotone" dataKey="warning" name="Warning" stroke="#f59e0b" strokeWidth={2} fill="url(#gradWarning)" dot={{ r: 3, fill: '#f59e0b' }} activeDot={{ r: 5 }} />
            <Area type="monotone" dataKey="safe"    name="Safe"    stroke="#22c55e" strokeWidth={2} fill="url(#gradSafe)"    dot={{ r: 3, fill: '#22c55e' }} activeDot={{ r: 5 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={styles.legend}>
        <div style={styles.legendItem}>
          <div style={{ ...styles.legendDot, background: '#ef4444' }} />
          <span>Blocked</span>
        </div>
        <div style={styles.legendItem}>
          <div style={{ ...styles.legendDot, background: '#f59e0b' }} />
          <span>Warning</span>
        </div>
        <div style={styles.legendItem}>
          <div style={{ ...styles.legendDot, background: '#22c55e' }} />
          <span>Safe</span>
        </div>
      </div>
    </div>
  )
}

const styles = {
  card: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: '14px',
    padding: '22px',
    display: 'flex',
    flexDirection: 'column',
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
  count: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--border2)',
    background: 'var(--bg3)',
    padding: '2px 8px',
    borderRadius: '4px',
    border: '1px solid var(--border)',
  },
  chartWrap: {
    height: '200px',
    minHeight: '200px',
  },
  legend: {
    display: 'flex',
    justifyContent: 'center',
    gap: '18px',
    marginTop: '14px',
    paddingTop: '14px',
    borderTop: '1px solid var(--border)',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
  },
  legendDot: {
    width: '7px',
    height: '7px',
    borderRadius: '2px',
  },
  tooltip: {
    background: 'var(--bg2)',
    border: '1px solid var(--border2)',
    borderRadius: '8px',
    padding: '10px 12px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
  },
  tooltipLabel: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
    marginBottom: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  tooltipRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: 'var(--mono)',
    fontSize: '11px',
    color: 'var(--text)',
  },
  tooltipDot: {
    width: '6px',
    height: '6px',
    borderRadius: '2px',
    flexShrink: 0,
  },
  tooltipName: {
    flex: 1,
  },
  tooltipValue: {
    fontWeight: '700',
  },
}
