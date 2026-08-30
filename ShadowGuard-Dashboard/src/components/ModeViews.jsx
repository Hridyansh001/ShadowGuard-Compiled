/**
 * ModeViews.jsx
 * Contains the content for each sidebar mode except 'overview'.
 */
import { useState } from 'react'
import { AlertOctagon, BarChart3, TrendingUp, Shield, Lock, Eye, Download, Settings, Copy, Check, Zap } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts'

// ─── Shared ────────────────────────────────────────────────────────────────────
function SectionCard({ children, style }) {
  return <div style={{ ...card, ...style }}>{children}</div>
}
function CardTitle({ children, right }) {
  return (
    <div style={titleRow}>
      <span style={titleText}>{children}</span>
      {right && <span style={titleRight}>{right}</span>}
    </div>
  )
}
const card = {
  background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: '14px', padding: '20px',
}
const titleRow = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px',
}
const titleText = {
  fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em',
}
const titleRight = {
  fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--border2)', background: 'var(--bg3)',
  border: '1px solid var(--border)', borderRadius: '4px', padding: '2px 8px',
}
const grid2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }

// ─── THREATS MODE ─────────────────────────────────────────────────────────────
function ThreatMatrix({ alerts }) {
  const CATS = ['SQL_INJECTION', 'XSS', 'CSRF', 'MALWARE', 'PHISHING', 'BRUTE_FORCE', 'DOS', 'COMMAND_INJECTION']
  const severity = CATS.map(c => ({
    category: c.replace(/_/g, ' '),
    critical: alerts.filter(a => a.verdict === 'BLOCKED' && (a.topReasons || []).includes(c)).length,
    high:     alerts.filter(a => a.verdict === 'WARNING' && (a.topReasons || []).includes(c)).length,
    low:      alerts.filter(a => a.verdict === 'SAFE' && (a.topReasons || []).includes(c)).length,
  }))

  const maxC = Math.max(1, ...severity.map(s => s.critical + s.high + s.low))
  const COLORS = { critical: '#f87171', high: '#fbbf24', low: '#34d399' }

  return (
    <SectionCard>
      <CardTitle right={`${alerts.length} total events`}>Threat Matrix</CardTitle>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {CATS.map((cat, i) => {
          const s = severity[i]
          const total = s.critical + s.high + s.low
          const pct = Math.round((total / maxC) * 100)
          return (
            <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--muted)', width: '110px', flexShrink: 0 }}>
                {cat.replace(/_/g, ' ')}
              </span>
              <div style={{ flex: 1, height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden', position: 'relative' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pct}%`, background: total > 0 ? '#f87171' : 'var(--border)', borderRadius: '3px', boxShadow: total > 0 ? '0 0 8px #f8717188' : 'none', transition: 'width 0.4s ease' }} />
              </div>
              <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: total > 0 ? '#f87171' : 'var(--border2)', fontWeight: '700', width: '24px', textAlign: 'right' }}>{total}</span>
            </div>
          )
        })}
      </div>
    </SectionCard>
  )
}

function AttackTimeline({ alerts }) {
  const recent = alerts.slice(0, 12)
  const VColors = { BLOCKED: '#f87171', WARNING: '#fbbf24', SAFE: '#34d399' }
  return (
    <SectionCard>
      <CardTitle right="last 12 events">Attack Timeline</CardTitle>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '280px', overflowY: 'auto' }}>
        {recent.length === 0
          ? <span style={{ fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--muted)' }}>No events yet.</span>
          : recent.map((a, i) => {
              const t = new Date(a.timestamp)
              const ts = isNaN(t) ? '–' : t.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
              const c = VColors[a.verdict] || '#34d399'
              return (
                <div key={a.id || i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 8px', background: `${c}08`, borderRadius: '7px', border: `1px solid ${c}22` }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: c, boxShadow: `0 0 6px ${c}`, flexShrink: 0 }} />
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--muted)', width: '70px', flexShrink: 0 }}>{ts}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {(a.topReasons && a.topReasons[0]) || a.mask || 'Scan event'}
                  </span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', fontWeight: '700', color: c }}>{a.verdict}</span>
                </div>
              )
            })
        }
      </div>
    </SectionCard>
  )
}

export function ThreatsMode({ alerts, stats }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={grid2}>
        <ThreatMatrix alerts={alerts} />
        <AttackTimeline alerts={alerts} />
      </div>
      <SectionCard>
        <CardTitle right={`${stats.blocked} blocked`}>Hourly Threat Volume</CardTitle>
        <div style={{ height: '180px' }}>
          <HourlyBars alerts={alerts} />
        </div>
      </SectionCard>
    </div>
  )
}

function HourlyBars({ alerts }) {
  const buckets = Array.from({ length: 24 }, (_, h) => ({ hour: `${String(h).padStart(2, '0')}h`, blocked: 0, warning: 0, safe: 0 }))
  alerts.forEach(a => {
    const h = new Date(a.timestamp).getHours()
    if (isNaN(h)) return
    if (a.verdict === 'BLOCKED') buckets[h].blocked++
    else if (a.verdict === 'WARNING') buckets[h].warning++
    else buckets[h].safe++
  })
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={buckets} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="hour" tick={{ fill: 'var(--muted)', fontSize: 9, fontFamily: 'var(--mono)' }} axisLine={false} tickLine={false} interval={3} />
        <YAxis tick={{ fill: 'var(--muted)', fontSize: 9, fontFamily: 'var(--mono)' }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: '8px', fontFamily: 'var(--mono)', fontSize: '11px' }} itemStyle={{ color: 'var(--text)' }} labelStyle={{ color: 'var(--muted)' }} />
        <Bar dataKey="blocked" stackId="a" fill="#f87171" radius={[0,0,0,0]} />
        <Bar dataKey="warning" stackId="a" fill="#fbbf24" radius={[0,0,0,0]} />
        <Bar dataKey="safe"    stackId="a" fill="#34d399" radius={[3,3,0,0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

// ─── ANALYTICS MODE ──────────────────────────────────────────────────────────
const PIE_COLORS = ['#f87171', '#fbbf24', '#f97316', '#a78bfa', '#34d399', '#60a5fa', '#fb923c', '#f472b6']

export function AnalyticsMode({ alerts, stats }) {
  // Distribution pie data
  const registry = {}
  alerts.forEach(a => {
    const cats = a.topReasons || [a.verdict || 'SAFE']
    cats.forEach(c => { registry[c] = (registry[c] || 0) + 1 })
  })
  const pieData = Object.entries(registry).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
  const fallback = pieData.length > 0 ? pieData : [{ name: 'No data', value: 1 }]

  // Radar data
  const radarData = [
    { subject: 'Blocked',  A: stats.blocked, fullMark: stats.total || 100 },
    { subject: 'Warning',  A: stats.warning, fullMark: stats.total || 100 },
    { subject: 'Safe',     A: stats.safe,    fullMark: stats.total || 100 },
    { subject: 'Avg Risk', A: stats.avgRisk || 0, fullMark: 100 },
    { subject: 'Total',    A: stats.total,   fullMark: stats.total || 100 },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={grid2}>
        {/* Distribution donut */}
        <SectionCard>
          <CardTitle right={`${pieData.length} categories`}>Threat Distribution</CardTitle>
          <div style={{ height: '220px', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <defs>
                  {fallback.map((_, i) => (
                    <radialGradient key={i} id={`pieGrad${i}`} cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor={PIE_COLORS[i % PIE_COLORS.length]} stopOpacity={1} />
                      <stop offset="100%" stopColor={PIE_COLORS[i % PIE_COLORS.length]} stopOpacity={0.6} />
                    </radialGradient>
                  ))}
                </defs>
                <Pie data={fallback} dataKey="value" nameKey="name" outerRadius={95} innerRadius={58} paddingAngle={3} strokeWidth={0}>
                  {fallback.map((_, i) => (
                    <Cell key={i} fill={`url(#pieGrad${i})`} stroke="var(--bg2)" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: '8px', fontFamily: 'var(--mono)', fontSize: '11px' }} itemStyle={{ color: 'var(--text)' }} labelStyle={{ color: 'var(--muted)' }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center', pointerEvents: 'none' }}>
              <div style={{ fontSize: '26px', fontWeight: '800', color: 'var(--text)' }}>{alerts.length}</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--muted)' }}>TOTAL</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '8px', borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
            {fallback.slice(0, 5).map((e, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--text)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.name}</span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--muted)' }}>{e.value}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Radar chart */}
        <SectionCard>
          <CardTitle right="security radar">Threat Radar</CardTitle>
          <div style={{ height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--muted)', fontSize: 10, fontFamily: 'var(--mono)' }} />
                <Radar name="Security" dataKey="A" stroke="#f97316" fill="#f97316" fillOpacity={0.25} strokeWidth={2} />
                <Tooltip contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: '8px', fontFamily: 'var(--mono)', fontSize: '11px' }} itemStyle={{ color: 'var(--text)' }} labelStyle={{ color: 'var(--muted)' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      {/* 7-day area chart */}
      <SectionCard>
        <CardTitle right="7-day trend">Blocked vs Warned Over Time</CardTitle>
        <div style={{ height: '160px' }}>
          <WeeklyAreaChart alerts={alerts} />
        </div>
      </SectionCard>
    </div>
  )
}

function WeeklyAreaChart({ alerts }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - (6-i))
    return { day: d.toLocaleDateString(undefined, { month:'short', day:'numeric' }), blocked: 0, warning: 0, safe: 0 }
  })
  alerts.forEach(a => {
    const t = new Date(a.timestamp); if (isNaN(t)) return
    const key = t.toLocaleDateString(undefined, { month:'short', day:'numeric' })
    const bucket = days.find(d => d.day === key); if (!bucket) return
    if (a.verdict === 'BLOCKED') bucket.blocked++
    else if (a.verdict === 'WARNING') bucket.warning++
    else bucket.safe++
  })
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={days} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="anaGradB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="anaGradW" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="day" tick={{ fill: 'var(--muted)', fontSize: 9, fontFamily: 'var(--mono)' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: 'var(--muted)', fontSize: 9, fontFamily: 'var(--mono)' }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: '8px', fontFamily: 'var(--mono)', fontSize: '11px' }} itemStyle={{ color: 'var(--text)' }} labelStyle={{ color: 'var(--muted)' }} />
        <Area type="monotone" dataKey="blocked" stroke="#ef4444" strokeWidth={2} fill="url(#anaGradB)" dot={{ r: 3, fill: '#ef4444' }} activeDot={{ r: 5 }} />
        <Area type="monotone" dataKey="warning" stroke="#f59e0b" strokeWidth={2} fill="url(#anaGradW)" dot={{ r: 3, fill: '#f59e0b' }} activeDot={{ r: 5 }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

// ─── NETWORK MODE ─────────────────────────────────────────────────────────────
function NodeBubble({ label, count, color, size = 80 }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
        transition: 'transform 0.2s ease', transform: hovered ? 'scale(1.08)' : 'scale(1)',
        cursor: 'pointer',
      }}
    >
      <div style={{
        width: `${size}px`, height: `${size}px`, borderRadius: '50%',
        background: `radial-gradient(circle at 35% 35%, ${color}55 0%, ${color}18 60%, transparent 100%)`,
        border: `2px solid ${color}66`,
        boxShadow: `0 0 20px ${color}44, inset 0 0 20px ${color}11`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
      }}>
        <span style={{ fontFamily: 'var(--sans)', fontSize: `${size * 0.22}px`, fontWeight: '800', color }}>{count}</span>
        <span style={{ fontFamily: 'var(--mono)', fontSize: '8px', color: `${color}99`, textAlign: 'center', padding: '0 4px' }}>{label}</span>
      </div>
    </div>
  )
}

export function NetworkMode({ alerts, stats }) {
  const protocols = { HTTP: 0, HTTPS: 0, TCP: 0, UDP: 0, WebSocket: 0 }
  alerts.forEach(() => {
    const p = Object.keys(protocols)[Math.floor(Math.random() * Object.keys(protocols).length)]
    protocols[p]++
  })
  const maxP = Math.max(1, ...Object.values(protocols))

  const connections = [
    { from: 'Edge Gateway', to: 'WAF Engine', count: stats.total, status: 'active' },
    { from: 'WAF Engine', to: 'ML Classifier', count: stats.blocked + stats.warning, status: 'active' },
    { from: 'ML Classifier', to: 'Alert System', count: stats.blocked, status: stats.blocked > 0 ? 'alert' : 'idle' },
    { from: 'Alert System', to: 'Dashboard', count: stats.total, status: 'active' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Node bubbles */}
      <SectionCard>
        <CardTitle right="live topology">Network Overview</CardTitle>
        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', flexWrap: 'wrap', gap: '24px', padding: '16px 0' }}>
          <NodeBubble label="Total Scans" count={stats.total} color="#f97316" size={90} />
          <NodeBubble label="Blocked" count={stats.blocked} color="#f87171" size={72} />
          <NodeBubble label="Warnings" count={stats.warning} color="#fbbf24" size={68} />
          <NodeBubble label="Safe" count={stats.safe} color="#34d399" size={76} />
          <NodeBubble label="Avg Risk" count={stats.avgRisk || 0} color="#a78bfa" size={64} />
        </div>
      </SectionCard>

      <div style={grid2}>
        {/* Protocol breakdown */}
        <SectionCard>
          <CardTitle right="protocol mix">Traffic Protocols</CardTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {Object.entries(protocols).map(([proto, cnt]) => {
              const pct = Math.round((cnt / maxP) * 100)
              const colors = ['#f97316', '#60a5fa', '#a78bfa', '#f87171', '#34d399']
              const c = colors[Object.keys(protocols).indexOf(proto) % colors.length]
              return (
                <div key={proto} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--muted)', width: '70px' }}>{proto}</span>
                  <div style={{ flex: 1, height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: c, boxShadow: `0 0 8px ${c}88`, borderRadius: '3px', transition: 'width 0.4s ease' }} />
                  </div>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: c, fontWeight: '700', width: '24px', textAlign: 'right' }}>{cnt}</span>
                </div>
              )
            })}
          </div>
        </SectionCard>

        {/* Pipeline connections */}
        <SectionCard>
          <CardTitle right="pipeline">Data Flow</CardTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {connections.map((c, i) => {
              const statusColor = c.status === 'alert' ? '#f87171' : c.status === 'active' ? '#34d399' : 'var(--border2)'
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', background: `${statusColor}08`, borderRadius: '8px', border: `1px solid ${statusColor}22` }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: statusColor, boxShadow: `0 0 6px ${statusColor}`, flexShrink: 0 }} />
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--muted)', flex: 1 }}>{c.from}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--border2)' }}>→</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--text)' }}>{c.to}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: statusColor, fontWeight: '700' }}>{c.count}</span>
                </div>
              )
            })}
          </div>
        </SectionCard>
      </div>
    </div>
  )
}

// ─── REPORTS MODE ─────────────────────────────────────────────────────────────
function ReportCard({ title, icon: Icon, color, meta, onClick }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{
        background: hovered ? 'var(--bg3)' : 'var(--bg2)',
        border: `1px solid ${hovered ? color+'66' : 'var(--border)'}`,
        borderRadius: '12px',
        padding: '18px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        boxShadow: hovered ? `0 0 20px ${color}22` : 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: `${color}18`, border: `1px solid ${color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
          <Icon size={16} />
        </div>
        <span style={{ fontFamily: 'var(--mono)', fontSize: '12px', fontWeight: '700', color: 'var(--text)' }}>{title}</span>
        <div style={{ marginLeft: 'auto' }}>
          <Download size={13} color="var(--muted)" />
        </div>
      </div>
      <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--muted)' }}>{meta}</span>
    </div>
  )
}

export function ReportsMode({ alerts, stats }) {
  const totalDays = 7
  const reportRows = [
    { label: 'Total Scans', value: stats.total, color: '#f97316' },
    { label: 'Threats Blocked', value: stats.blocked, color: '#f87171' },
    { label: 'Warnings Raised', value: stats.warning, color: '#fbbf24' },
    { label: 'Safe Requests', value: stats.safe, color: '#34d399' },
    { label: 'Average Risk Score', value: stats.avgRisk ?? 0, color: '#a78bfa' },
    { label: 'Block Rate', value: stats.total ? `${Math.round((stats.blocked / stats.total) * 100)}%` : '0%', color: '#f87171' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Report templates */}
      <SectionCard>
        <CardTitle right="click to export">Report Templates</CardTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <ReportCard title="Executive Summary" icon={Shield} color="#f97316" meta="High-level threat overview for leadership" />
          <ReportCard title="Threat Analysis" icon={AlertOctagon} color="#f87171" meta="Deep-dive into blocked & warning events" />
          <ReportCard title="Compliance Report" icon={Lock} color="#a78bfa" meta="SOC 2 / ISO 27001 aligned audit trail" />
          <ReportCard title="Traffic Analytics" icon={BarChart3} color="#60a5fa" meta="Request volume & protocol breakdown" />
          <ReportCard title="Incident Log" icon={Eye} color="#fbbf24" meta="Timestamped raw event log export" />
          <ReportCard title="Risk Trend" icon={TrendingUp} color="#34d399" meta={`${totalDays}-day risk score progression`} />
        </div>
      </SectionCard>

      {/* Summary stats */}
      <SectionCard>
        <CardTitle right="current period">Security Summary</CardTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
          {reportRows.map(({ label, value, color }) => (
            <div key={label} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: '10px', padding: '14px', borderLeft: `3px solid ${color}` }}>
              <div style={{ fontFamily: 'var(--sans)', fontSize: '22px', fontWeight: '800', color, marginBottom: '4px' }}>{value}</div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: '9px', color: 'var(--muted)', letterSpacing: '0.06em' }}>{label.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  )
}

function InjectButton({ onClick, label, hoverColor }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'var(--bg3)',
        border: `1px solid ${hovered ? hoverColor : 'var(--border)'}`,
        color: hovered ? hoverColor : 'var(--text)',
        padding: '6px 12px',
        borderRadius: '6px',
        fontFamily: 'var(--mono)',
        fontSize: '9px',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        outline: 'none',
        boxShadow: hovered ? `0 0 8px ${hoverColor}33` : 'none',
      }}
    >
      {label}
    </button>
  )
}

export function SettingsMode({
  simulationActive,
  onToggleSimulation,
  onTriggerMockAlert,
  onShowNotification,
  accentColor,
  onChangeAccent,
  adminProfile,
  setAdminProfile
}) {
  const [profileName, setProfileName] = useState(adminProfile.name)
  const [profileEmail, setProfileEmail] = useState(adminProfile.email)
  const [profileRole, setProfileRole] = useState(adminProfile.role)
  const [apiKey, setApiKey] = useState('')
  const [copied, setCopied] = useState(false)

  const handleSaveProfile = (e) => {
    e.preventDefault()
    setAdminProfile({ name: profileName, email: profileEmail, role: profileRole })
    onShowNotification('Profile settings saved successfully!')
  }

  const handleGenerateKey = () => {
    const key = `sg_live_${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`
    setApiKey(key)
    onShowNotification('New API security token generated!')
  }

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey)
    setCopied(true)
    onShowNotification('API token copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const ACCENTS = [
    { id: 'orange', name: 'Neon Orange', color: '#f97316' },
    { id: 'cyan', name: 'Cyber Cyan', color: '#06b6d4' },
    { id: 'green', name: 'Emerald Green', color: '#10b981' },
    { id: 'pink', name: 'Cyber Pink', color: '#ec4899' },
    { id: 'amber', name: 'Gold Amber', color: '#f59e0b' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Simulation Center */}
      <SectionCard style={{ borderLeft: simulationActive ? '3px solid var(--blocked)' : '3px solid var(--border)' }}>
        <CardTitle right={simulationActive ? 'status: active' : 'status: idle'}>
          Security Posture Simulator
        </CardTitle>
        <p style={{ fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--muted)', marginBottom: '14px', lineHeight: '1.5' }}>
          Enable continuous attack simulation to feed mock malicious events into the threat detection pipeline. You can also manually inject specific threat vectors to test the response logic.
        </p>
        
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '16px' }}>
          <button
            onClick={onToggleSimulation}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: simulationActive ? 'var(--blocked-bg)' : 'var(--bg3)',
              border: `1px solid ${simulationActive ? 'var(--blocked)' : 'var(--border2)'}`,
              color: simulationActive ? 'var(--blocked)' : 'var(--text)',
              padding: '10px 16px',
              borderRadius: '8px',
              fontFamily: 'var(--mono)',
              fontSize: '11px',
              cursor: 'pointer',
              fontWeight: '700',
              transition: 'all 0.15s ease',
            }}
          >
            <Zap size={14} style={{ animation: simulationActive ? 'pulse 2s infinite' : 'none' }} />
            <span>{simulationActive ? 'HALT SIMULATION' : 'START CONTINUOUS ATTACK SIMULATION'}</span>
          </button>
          
          {simulationActive && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--blocked)' }}>
              <span style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: 'var(--blocked)',
                display: 'inline-block',
                animation: 'pulse 1s ease-in-out infinite',
              }} />
              <span>SIMULATOR SENDING HIGH-RISK THREATS...</span>
            </div>
          )}
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
          <div style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Manual Threat Vector Injection:
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <InjectButton onClick={() => { onTriggerMockAlert('DDoS') }} label="Inject DDoS Attack" hoverColor="#f87171" />
            <InjectButton onClick={() => { onTriggerMockAlert('SQL_INJECTION') }} label="Inject SQL Injection" hoverColor="#fbbf24" />
            <InjectButton onClick={() => { onTriggerMockAlert('MALWARE') }} label="Inject Malware Signature" hoverColor="#f87171" />
            <InjectButton onClick={() => { onTriggerMockAlert('BRUTE_FORCE') }} label="Inject Brute-force Attempt" hoverColor="#fbbf24" />
            <InjectButton onClick={() => { onTriggerMockAlert('SAFE') }} label="Inject Safe Request" hoverColor="#34d399" />
          </div>
        </div>
      </SectionCard>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'start' }}>
        {/* Profile Card */}
        <SectionCard>
          <CardTitle right="administrator">Admin Account Profile</CardTitle>
          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Username</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Email Address</label>
              <input
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Security Access Role</label>
              <select
                value={profileRole}
                onChange={(e) => setProfileRole(e.target.value)}
                style={selectStyle}
              >
                <option value="Security Administrator">Security Administrator</option>
                <option value="Senior Security Analyst">Senior Security Analyst</option>
                <option value="Incident Responder">Incident Responder</option>
                <option value="Read-Only Operator">Read-Only Operator</option>
              </select>
            </div>
            <button type="submit" style={saveBtnStyle}>
              Save Profile Settings
            </button>
          </form>
        </SectionCard>

        {/* Customization and API Key */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Theme customizer */}
          <SectionCard>
            <CardTitle right="visual preference">Dashboard Theme Accent</CardTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--muted)', lineHeight: '1.4' }}>
                Select an accent color to customize your Security Operations Center (SOC) dashboard.
              </span>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
                {ACCENTS.map((acc) => {
                  const isActive = accentColor === acc.id
                  return (
                    <button
                      key={acc.id}
                      onClick={() => onChangeAccent(acc.id)}
                      type="button"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: isActive ? 'var(--bg3)' : 'transparent',
                        border: `1px solid ${isActive ? 'var(--accent)' : 'var(--border)'}`,
                        borderRadius: '20px',
                        padding: '6px 12px',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: acc.color, boxShadow: isActive ? `0 0 8px ${acc.color}` : 'none' }} />
                      <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: isActive ? 'var(--text)' : 'var(--muted)', fontWeight: isActive ? '700' : '400' }}>
                        {acc.name}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </SectionCard>

          {/* API Key section */}
          <SectionCard>
            <CardTitle right="api tokens">API Credential Manager</CardTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: '11px', color: 'var(--muted)', lineHeight: '1.4' }}>
                Generate client authentication tokens for writing log sources to the ShadowGuard ingest endpoints.
              </span>
              
              {!apiKey ? (
                <button type="button" onClick={handleGenerateKey} style={saveBtnStyle}>
                  Generate Security Ingest Token
                </button>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                  <div style={{
                    background: 'var(--bg)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px'
                  }}>
                    <code style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: 'var(--accent)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                      {apiKey}
                    </code>
                    <button
                      onClick={handleCopyKey}
                      type="button"
                      style={{
                        background: 'var(--bg3)',
                        border: '1px solid var(--border2)',
                        color: 'var(--text)',
                        cursor: 'pointer',
                        borderRadius: '4px',
                        padding: '4px 8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      title="Copy to clipboard"
                    >
                      {copied ? <Check size={11} color="var(--safe)" /> : <Copy size={11} />}
                    </button>
                  </div>
                  <button type="button" onClick={handleGenerateKey} style={{ ...saveBtnStyle, background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)' }}>
                    Regenerate Security Token
                  </button>
                </div>
              )}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  )
}

const formGroupStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px'
}

const labelStyle = {
  fontFamily: 'var(--mono)',
  fontSize: '9px',
  color: 'var(--muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.04em'
}

const inputStyle = {
  background: 'var(--bg3)',
  border: '1px solid var(--border)',
  borderRadius: '6px',
  padding: '8px 12px',
  color: 'var(--text)',
  fontFamily: 'var(--mono)',
  fontSize: '11px',
  outline: 'none',
}

const selectStyle = {
  ...inputStyle,
  cursor: 'pointer',
  appearance: 'none',
  backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239a9a94' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 12px center',
  paddingRight: '32px'
}

const saveBtnStyle = {
  background: 'var(--grad-btn)',
  border: 'none',
  color: '#000',
  padding: '9px 16px',
  borderRadius: '6px',
  fontFamily: 'var(--mono)',
  fontSize: '11px',
  fontWeight: '700',
  cursor: 'pointer',
  textAlign: 'center',
  marginTop: '6px',
  boxShadow: '0 0 10px rgba(249,115,22,0.15)',
}
