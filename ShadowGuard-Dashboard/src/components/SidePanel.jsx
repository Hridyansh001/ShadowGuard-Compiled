import { useState, useEffect } from 'react'
import { Ban, AlertTriangle, CheckCircle, Gauge, Zap, ListFilter } from 'lucide-react'

// ─── shared helpers ───────────────────────────────────────────────────────────
function computeScore(stats) {
  if (!stats.total) return 0
  const raw = (stats.blocked * 100 + stats.warning * 45) / stats.total
  return Math.max(0, Math.min(100, Math.round(raw)))
}
function levelFor(score) {
  if (score >= 70) return { label: 'Critical', color: '#f87171' }
  if (score >= 40) return { label: 'Elevated', color: '#fbbf24' }
  if (score >= 15) return { label: 'Moderate', color: '#f97316' }
  return { label: 'Low', color: '#34d399' }
}
function timeAgo(ts) {
  const diff = Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 60000))
  if (diff < 1) return 'just now'
  if (diff < 60) return `${diff}m ago`
  const h = Math.round(diff / 60)
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`
}

// ─── Risk tab ─────────────────────────────────────────────────────────────────
const RADIUS = 70
const CIRC = Math.PI * RADIUS

function RiskTab({ stats }) {
  const target = computeScore(stats)
  const [animated, setAnimated] = useState(0)
  const { label, color } = levelFor(target)

  useEffect(() => {
    let raf
    const start = animated
    const t0 = performance.now()
    const dur = 700
    function tick(now) {
      const t = Math.min(1, (now - t0) / dur)
      const e = 1 - Math.pow(1 - t, 3)
      setAnimated(Math.round(start + (target - start) * e))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target])

  const offset = CIRC - (animated / 100) * CIRC

  // Threat bars
  const bars = [
    { label: 'Blocked', val: stats.blocked, total: stats.total, color: '#f87171' },
    { label: 'Warning', val: stats.warning, total: stats.total, color: '#fbbf24' },
    { label: 'Safe',    val: stats.safe,    total: stats.total, color: '#34d399' },
  ]

  return (
    <div style={tabStyles.body}>
      {/* Gauge */}
      <div style={tabStyles.gaugeWrap}>
        <svg width="160" height="90" viewBox="0 0 180 100">
          <defs>
            <linearGradient id="spGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="45%" stopColor="#f97316" />
              <stop offset="70%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#f87171" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          {/* Track */}
          <path d="M 17 97 A 70 70 0 0 1 163 97" fill="none" stroke="var(--border)" strokeWidth="10" strokeLinecap="round" />
          {/* Gradient overlay */}
          <path d="M 17 97 A 70 70 0 0 1 163 97" fill="none" stroke="url(#spGaugeGrad)" strokeWidth="10" strokeLinecap="round" opacity="0.2" />
          {/* Animated arc */}
          <path
            d="M 17 97 A 70 70 0 0 1 163 97"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={offset}
            filter="url(#glow)"
            style={{ transition: 'stroke 0.3s ease' }}
          />
          {/* Center score */}
          <text x="90" y="78" textAnchor="middle" fill={color} fontSize="22" fontWeight="800" fontFamily="var(--sans)">
            {animated}
          </text>
          <text x="90" y="92" textAnchor="middle" fill="var(--muted)" fontSize="8" fontFamily="var(--mono)">
            / 100
          </text>
        </svg>
        <span style={{ ...tabStyles.levelBadge, color, borderColor: color, boxShadow: `0 0 10px ${color}44` }}>
          {label}
        </span>
      </div>

      {/* Bars */}
      <div style={tabStyles.bars}>
        {bars.map((b) => {
          const pct = b.total ? Math.round((b.val / b.total) * 100) : 0
          return (
            <div key={b.label} style={tabStyles.barRow}>
              <span style={tabStyles.barLabel}>{b.label}</span>
              <div style={tabStyles.barTrack}>
                <div style={{ ...tabStyles.barFill, width: `${pct}%`, background: b.color, boxShadow: `0 0 6px ${b.color}88` }} />
              </div>
              <span style={{ ...tabStyles.barVal, color: b.color }}>{b.val}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Live Feed tab ────────────────────────────────────────────────────────────
const V_CFG = {
  BLOCKED: { color: '#f87171', Icon: Ban },
  WARNING: { color: '#fbbf24', Icon: AlertTriangle },
  SAFE:    { color: '#34d399', Icon: CheckCircle },
}

function LiveFeedTab({ alerts }) {
  const recent = alerts.slice(0, 8)
  return (
    <div style={tabStyles.body}>
      <div style={tabStyles.liveHeader}>
        <span style={tabStyles.liveDot} />
        <span style={tabStyles.liveText}>Live stream</span>
      </div>
      <div style={tabStyles.feedList}>
        {recent.length === 0
          ? <div style={tabStyles.empty}>Waiting for activity…</div>
          : recent.map((a, i) => {
              const cfg = V_CFG[a.verdict] || V_CFG.SAFE
              const { Icon } = cfg
              const t = new Date(a.timestamp)
              const ts = isNaN(t) ? '–' : t.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
              const lbl = (a.topReasons && a.topReasons[0]) || a.mask || 'Scan'
              return (
                <div key={a.id || i} style={{ ...tabStyles.feedRow, animation: 'fadeIn 0.2s ease' }}>
                  <span style={tabStyles.feedTime}>{ts}</span>
                  <div style={{ ...tabStyles.feedIcon, color: cfg.color, background: `${cfg.color}18`, border: `1px solid ${cfg.color}44` }}>
                    <Icon size={10} />
                  </div>
                  <span style={tabStyles.feedLabel}>{lbl}</span>
                </div>
              )
            })
        }
      </div>
    </div>
  )
}

// ─── Top Rules tab ────────────────────────────────────────────────────────────
function TopRulesTab({ alerts }) {
  const registry = {}
  alerts.forEach((a) => {
    const cats = a.topReasons || [a.verdict || 'SAFE']
    cats.forEach((c) => { registry[c] = (registry[c] || 0) + 1 })
  })
  const sorted = Object.entries(registry)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
  const maxVal = sorted[0]?.[1] || 1

  const RULE_COLORS = ['#f87171', '#fbbf24', '#f97316', '#a78bfa', '#34d399', '#60a5fa', '#fb923c', '#f472b6']

  return (
    <div style={tabStyles.body}>
      <div style={tabStyles.rulesHeader}>
        <span style={tabStyles.rulesCount}>{sorted.length} rule categories</span>
      </div>
      {sorted.length === 0
        ? <div style={tabStyles.empty}>No data yet.</div>
        : sorted.map(([name, val], i) => {
            const pct = Math.round((val / maxVal) * 100)
            const c = RULE_COLORS[i % RULE_COLORS.length]
            return (
              <div key={name} style={tabStyles.ruleRow}>
                <div style={tabStyles.ruleTop}>
                  <span style={tabStyles.ruleName}>{name}</span>
                  <span style={{ ...tabStyles.ruleVal, color: c }}>{val}</span>
                </div>
                <div style={tabStyles.ruleTrack}>
                  <div style={{ ...tabStyles.ruleFill, width: `${pct}%`, background: `linear-gradient(90deg, ${c}cc, ${c}44)`, boxShadow: `0 0 8px ${c}66` }} />
                </div>
              </div>
            )
          })
      }
    </div>
  )
}

// ─── Main SidePanel ───────────────────────────────────────────────────────────
const TABS = [
  { id: 'risk',    label: 'Risk',    icon: Gauge },
  { id: 'live',   label: 'Live',    icon: Zap },
  { id: 'rules',  label: 'Rules',   icon: ListFilter },
]

export default function SidePanel({ stats, alerts }) {
  const [activeTab, setActiveTab] = useState('risk')

  return (
    <div style={styles.card}>
      {/* Tab bar */}
      <div style={styles.tabBar}>
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id
          return (
            <button
              key={id}
              style={{
                ...styles.tabBtn,
                background: active ? 'var(--bg3)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--muted)',
                borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
                boxShadow: active ? '0 0 12px rgba(249,115,22,0.15)' : 'none',
              }}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={12} />
              <span>{label}</span>
            </button>
          )
        })}
      </div>

      {/* Tab content */}
      {activeTab === 'risk'  && <RiskTab stats={stats} />}
      {activeTab === 'live'  && <LiveFeedTab alerts={alerts} />}
      {activeTab === 'rules' && <TopRulesTab alerts={alerts} />}
    </div>
  )
}

const styles = {
  card: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: '14px',
    overflow: 'hidden',
  },
  tabBar: {
    display: 'flex',
    borderBottom: '1px solid var(--border)',
    background: 'var(--bg)',
  },
  tabBtn: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '5px',
    padding: '10px 6px',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    fontWeight: '600',
    letterSpacing: '0.04em',
    transition: 'all 0.15s ease',
  },
}

const tabStyles = {
  body: {
    padding: '16px',
  },
  // Risk
  gaugeWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '12px',
  },
  levelBadge: {
    fontFamily: 'var(--mono)',
    fontSize: '9px',
    fontWeight: '700',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    border: '1px solid',
    borderRadius: '20px',
    padding: '2px 10px',
    marginTop: '2px',
  },
  bars: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    borderTop: '1px solid var(--border)',
    paddingTop: '12px',
  },
  barRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  barLabel: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
    width: '46px',
    flexShrink: 0,
  },
  barTrack: {
    flex: 1,
    height: '5px',
    background: 'var(--border)',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 0.5s ease',
  },
  barVal: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    fontWeight: '700',
    minWidth: '24px',
    textAlign: 'right',
  },
  // Live
  liveHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    marginBottom: '10px',
  },
  liveDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'var(--safe)',
    boxShadow: '0 0 6px var(--safe)',
    animation: 'pulse 2s ease-in-out infinite',
    flexShrink: 0,
  },
  liveText: {
    fontFamily: 'var(--mono)',
    fontSize: '9px',
    color: 'var(--muted)',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
  },
  feedList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  feedRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
  },
  feedTime: {
    fontFamily: 'var(--mono)',
    fontSize: '9px',
    color: 'var(--muted)',
    flexShrink: 0,
    width: '62px',
  },
  feedIcon: {
    width: '18px',
    height: '18px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  feedLabel: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--text)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    flex: 1,
  },
  // Rules
  rulesHeader: {
    marginBottom: '10px',
  },
  rulesCount: {
    fontFamily: 'var(--mono)',
    fontSize: '9px',
    color: 'var(--muted)',
    letterSpacing: '0.06em',
  },
  ruleRow: {
    marginBottom: '8px',
  },
  ruleTop: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '3px',
  },
  ruleName: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--text)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    maxWidth: '180px',
  },
  ruleVal: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    fontWeight: '700',
    flexShrink: 0,
  },
  ruleTrack: {
    height: '4px',
    background: 'var(--border)',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  ruleFill: {
    height: '100%',
    borderRadius: '2px',
    transition: 'width 0.5s ease',
  },
  // Shared
  empty: {
    fontFamily: 'var(--mono)',
    fontSize: '11px',
    color: 'var(--muted)',
    padding: '8px 0',
  },
}
