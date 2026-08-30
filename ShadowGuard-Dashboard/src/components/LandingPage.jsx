import { useEffect, useState } from 'react'
import {
  Shield, ArrowRight, Network, Activity, BarChart4,
  Server, Database, Globe, AlertTriangle, CheckCircle2
} from 'lucide-react'

// Pure monochrome editorial palette
const C = {
  bg: '#000000',
  bg2: '#0a0a0a',
  bg3: '#141414',
  border: '#1f1f1f',
  border2: '#2e2e2e',
  text: '#ffffff',
  text2: '#e0e0e0',
  muted: '#737373',
  accent: '#ffffff',
  accentInverted: '#000000',
  safe: '#a3e635',     // Sharp lime for safe/positive data only
  warning: '#facc15',
  danger: '#f87171',
}

const FACTS = [
  { num: '94.2%', label: 'Detection Accuracy' },
  { num: '42ms',  label: 'Avg. Response Time' },
  { num: '12k+',  label: 'Daily Events Scanned' },
]

export default function LandingPage({ navigate, isAuthenticated }) {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setTick(n => n + 1), 1200)
    return () => clearInterval(t)
  }, [])

  const FEED = [
    { type: 'SQL_INJECTION', risk: 85, color: C.danger,   flag: 'BLOCKED' },
    { type: 'DDoS_FLOOD',    risk: 93, color: C.danger,   flag: 'BLOCKED' },
    { type: 'BRUTE_FORCE',   risk: 61, color: C.warning,  flag: 'WARNING' },
    { type: 'SAFE_REQUEST',  risk: 8,  color: C.safe,     flag: 'SAFE'    },
  ]
  const activeFeedIdx = tick % FEED.length

  return (
    <div style={s.root}>
      {/* Horizontal rule grid overlay */}
      <div style={s.gridOverlay} />

      {/* ─── Nav ─── */}
      <header style={s.nav}>
        <div style={s.navInner}>
          <div style={s.logoRow}>
            <div style={s.shieldDot} />
            <span style={s.logoText}>ShadowGuard</span>
          </div>
          <button
            style={s.navCta}
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
          >
            {isAuthenticated ? 'Open Console' : 'Log In'} <ArrowRight size={13} />
          </button>
        </div>
      </header>

      {/* ─── Hero ─── */}
      <section style={s.hero}>
        <div style={s.heroLabel}>
          <span style={s.heroBadge}>SECURITY CONSOLE</span>
        </div>

        <h1 style={s.heroTitle}>
          Every Threat.<br/>
          <span style={s.heroTitleAccent}>Every Second.</span>
        </h1>

        <p style={s.heroSub}>
          ShadowGuard is a unified command center built for security engineers who need complete visibility — live alerts, deep analytics, and network topology in one place.
        </p>

        <div style={s.heroCtas}>
          <button
            style={s.primaryCta}
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
          >
            Access Dashboard <ArrowRight size={14} />
          </button>
          <button style={s.ghostCta} onClick={() => navigate('/register')}>
            Request Access
          </button>
        </div>

        {/* Ticker stats */}
        <div style={s.factsRow}>
          {FACTS.map((f, i) => (
            <div key={i} style={s.factItem}>
              <div style={s.factNum}>{f.num}</div>
              <div style={s.factLabel}>{f.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Divider ─── */}
      <div style={s.divider} />

      {/* ─── Live Dashboard Preview ─── */}
      <section style={s.section}>
        <div style={s.sectionTag}>LIVE PREVIEW</div>
        <h2 style={s.sectionH2}>The Console at a Glance</h2>
        <p style={s.sectionSub}>A real-time overview of your security posture. Threats are scored, classified, and surfaced instantly.</p>

        <div style={s.previewCard}>
          {/* Top bar */}
          <div style={s.previewBar}>
            <div style={{ display: 'flex', gap: '6px' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: C.danger, display: 'inline-block' }} />
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: C.warning, display: 'inline-block' }} />
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: C.safe, display: 'inline-block' }} />
            </div>
            <div style={s.previewBarLabel}>sg-console — overview</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={s.liveIndicator} />
              <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: C.safe }}>LIVE</span>
            </div>
          </div>

          {/* Stats row */}
          <div style={s.previewStats}>
            {[
              { label: 'TOTAL SCANS', val: '12,847', color: C.text },
              { label: 'BLOCKED',     val: '2,140',  color: C.danger },
              { label: 'WARNINGS',    val: '341',    color: C.warning },
              { label: 'SAFE',        val: '10,366', color: C.safe },
            ].map((st, i) => (
              <div key={i} style={s.previewStat}>
                <div style={s.previewStatLabel}>{st.label}</div>
                <div style={{ ...s.previewStatVal, color: st.color }}>{st.val}</div>
              </div>
            ))}
          </div>

          {/* Alert feed */}
          <div style={s.feedWrap}>
            {FEED.map((item, i) => (
              <div
                key={i}
                style={{
                  ...s.feedRow,
                  opacity: i === activeFeedIdx ? 1 : 0.38,
                  borderLeft: `3px solid ${i === activeFeedIdx ? item.color : C.border}`,
                  transition: 'opacity 0.5s ease, border-color 0.5s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                  <span style={s.feedType}>{item.type}</span>
                </div>
                <span style={{ ...s.feedFlag, color: item.color }}>{item.flag}</span>
                <span style={s.feedRisk}>RISK: {item.risk}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Feature: Network Topology ─── */}
      <section style={{ ...s.section, background: C.bg2, borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, maxWidth: '100%', padding: '80px 0' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 20px', display: 'flex', gap: '80px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={s.sectionTag}>NETWORK TOPOLOGY</div>
            <h2 style={s.sectionH2}>Know Your Attack Surface.</h2>
            <p style={s.sectionSub}>
              Visualize every node, edge, and connection in your infrastructure. Our topology map highlights exposed endpoints, suspicious routing, and structural anomalies in real time.
            </p>
            <ul style={s.checkList}>
              {['Live node mapping', 'Anomalous connection detection', 'Interactive path exploration'].map((t, i) => (
                <li key={i} style={s.checkItem}>
                  <CheckCircle2 size={14} color={C.safe} /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={s.topoCard}>
              <svg width="100%" height="260" style={{ overflow: 'visible' }}>
                {/* Lines */}
                <line x1="50%" y1="40" x2="20%" y2="130" stroke={C.border2} strokeWidth="1.5" />
                <line x1="50%" y1="40" x2="80%" y2="130" stroke={C.danger} strokeWidth="1.5" strokeDasharray="5 3" />
                <line x1="20%" y1="130" x2="50%" y2="220" stroke={C.border2} strokeWidth="1.5" />
                <line x1="80%" y1="130" x2="50%" y2="220" stroke={C.border2} strokeWidth="1.5" />
                {/* Nodes */}
                {[
                  { cx: '50%', cy: 40,  Icon: Globe,    color: C.safe,    label: 'Edge / CDN' },
                  { cx: '20%', cy: 130, Icon: Server,   color: C.warning, label: 'App Server' },
                  { cx: '80%', cy: 130, Icon: Database, color: C.danger,  label: 'DB [ALERT]' },
                  { cx: '50%', cy: 220, Icon: Shield,   color: C.text,    label: 'Guard Layer' },
                ].map(({ cx, cy, Icon, color, label }, i) => (
                  <g key={i}>
                    <circle cx={cx} cy={cy} r="24" fill={C.bg3} stroke={color} strokeWidth="1.5" />
                    <foreignObject x={`calc(${cx} - 12px)`} y={cy - 12} width="24" height="24">
                      <Icon size={14} color={color} style={{ display: 'block', margin: 'auto' }} />
                    </foreignObject>
                    <text x={cx} y={cy + 40} textAnchor="middle" fontFamily="var(--mono)" fontSize="9" fill={C.muted}>{label}</text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Feature: Analytics ─── */}
      <section style={s.section}>
        <div style={{ display: 'flex', gap: '80px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={s.analyticsCard}>
              <div style={s.analyticsTitle}>Threat Trend — Last 7 Days</div>
              <div style={s.barChart}>
                {[12, 32, 18, 45, 28, 60, 38].map((h, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', flex: 1 }}>
                    <div style={{ height: `${h * 2}px`, width: '100%', background: i === 5 ? C.danger : C.border2, borderRadius: '2px 2px 0 0', transition: 'background 0.3s' }} />
                    <span style={s.barLabel}>{['M','T','W','T','F','S','S'][i]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={s.sectionTag}>DEEP ANALYTICS</div>
            <h2 style={s.sectionH2}>See the Pattern.<br />Stop the Attack.</h2>
            <p style={s.sectionSub}>
              Aggregate threat trends across time, correlate attack vectors, and drill into individual events. The Deep Analytics module surfaces hidden patterns before they escalate into incidents.
            </p>
            <ul style={s.checkList}>
              {['Historical trend visualization', 'Activity heatmaps', 'Risk score breakdowns'].map((t, i) => (
                <li key={i} style={s.checkItem}>
                  <CheckCircle2 size={14} color={C.safe} /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ─── */}
      <section style={s.ctaBanner}>
        <div style={s.ctaBannerInner}>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: '36px', fontWeight: '700', color: C.accentInverted, marginBottom: '12px' }}>
            Ready to secure your infrastructure?
          </h2>
          <p style={{ fontFamily: 'var(--sans)', fontSize: '14px', color: 'rgba(0,0,0,0.6)', marginBottom: '28px' }}>
            Get started in minutes. No extra tooling required.
          </p>
          <button
            style={s.ctaBannerBtn}
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
          >
            Enter the Console <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer style={s.footer}>
        <div style={s.footerInner}>
          <div style={s.logoRow}>
            <div style={s.shieldDot} />
            <span style={{ ...s.logoText, fontSize: '14px' }}>ShadowGuard</span>
          </div>
          <span style={s.footerCopy}>© 2026 ShadowGuard. All rights reserved.</span>
        </div>
      </footer>

      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.2} }
        @media (max-width: 768px) {
          .sg-hero-title { font-size: 36px !important; }
        }
      `}</style>
    </div>
  )
}

const s = {
  root: { minHeight: '100vh', background: C.bg, color: C.text, position: 'relative', overflow: 'hidden' },
  gridOverlay: {
    position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
    backgroundImage: `linear-gradient(${C.border} 1px, transparent 1px)`,
    backgroundSize: '100% 80px',
    opacity: 0.4,
  },

  nav: { position: 'sticky', top: 0, zIndex: 20, background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(8px)', borderBottom: `1px solid ${C.border}` },
  navInner: { maxWidth: '1100px', margin: '0 auto', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  logoRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  shieldDot: { width: '8px', height: '8px', borderRadius: '50%', background: C.text },
  logoText: { fontFamily: 'var(--sans)', fontSize: '16px', fontWeight: '700', letterSpacing: '0.04em', color: C.text },
  navCta: { display: 'flex', alignItems: 'center', gap: '6px', background: C.text, color: C.accentInverted, border: 'none', borderRadius: '20px', padding: '8px 20px', fontFamily: 'var(--sans)', fontSize: '13px', fontWeight: '600', cursor: 'pointer', transition: 'opacity 0.15s' },

  hero: { maxWidth: '1100px', margin: '0 auto', padding: '120px 24px 80px', position: 'relative', zIndex: 1 },
  heroLabel: { marginBottom: '24px' },
  heroBadge: { fontFamily: 'var(--mono)', fontSize: '10px', color: C.muted, letterSpacing: '0.15em', border: `1px solid ${C.border}`, padding: '5px 12px', borderRadius: '4px' },
  heroTitle: { fontFamily: 'var(--serif)', fontSize: '72px', fontWeight: '700', lineHeight: '1.0', letterSpacing: '-0.03em', marginBottom: '28px', color: C.text, className: 'sg-hero-title' },
  heroTitleAccent: { color: C.text, WebkitTextStroke: '1px rgba(255,255,255,0.3)', WebkitTextFillColor: 'transparent' },
  heroSub: { fontFamily: 'var(--sans)', fontSize: '16px', color: C.muted, lineHeight: '1.7', maxWidth: '560px', marginBottom: '40px' },
  heroCtas: { display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '60px' },
  primaryCta: { display: 'flex', alignItems: 'center', gap: '8px', background: C.text, color: C.accentInverted, border: 'none', borderRadius: '6px', padding: '14px 28px', fontFamily: 'var(--sans)', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
  ghostCta: { background: 'transparent', color: C.text, border: `1px solid ${C.border2}`, borderRadius: '6px', padding: '14px 28px', fontFamily: 'var(--sans)', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
  factsRow: { display: 'flex', gap: '40px', flexWrap: 'wrap', borderTop: `1px solid ${C.border}`, paddingTop: '40px' },
  factItem: {},
  factNum: { fontFamily: 'var(--sans)', fontSize: '32px', fontWeight: '800', color: C.text, letterSpacing: '-0.02em' },
  factLabel: { fontFamily: 'var(--mono)', fontSize: '10px', color: C.muted, letterSpacing: '0.08em', marginTop: '4px' },

  divider: { height: '1px', background: C.border },

  section: { maxWidth: '1100px', margin: '0 auto', padding: '100px 24px', position: 'relative', zIndex: 1 },
  sectionTag: { fontFamily: 'var(--mono)', fontSize: '10px', color: C.muted, letterSpacing: '0.15em', marginBottom: '16px' },
  sectionH2: { fontFamily: 'var(--serif)', fontSize: '40px', fontWeight: '700', color: C.text, lineHeight: '1.15', marginBottom: '16px' },
  sectionSub: { fontFamily: 'var(--sans)', fontSize: '15px', color: C.muted, lineHeight: '1.7', maxWidth: '520px', marginBottom: '28px' },
  checkList: { listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' },
  checkItem: { display: 'flex', alignItems: 'center', gap: '10px', fontFamily: 'var(--sans)', fontSize: '14px', color: C.text2 },

  previewCard: { background: C.bg2, border: `1px solid ${C.border2}`, borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' },
  previewBar: { background: C.bg3, borderBottom: `1px solid ${C.border}`, padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  previewBarLabel: { fontFamily: 'var(--mono)', fontSize: '11px', color: C.muted },
  liveIndicator: { width: '6px', height: '6px', borderRadius: '50%', background: C.safe, display: 'inline-block', animation: 'blink 1.5s ease-in-out infinite' },
  previewStats: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: `1px solid ${C.border}` },
  previewStat: { padding: '20px', borderRight: `1px solid ${C.border}` },
  previewStatLabel: { fontFamily: 'var(--mono)', fontSize: '8px', color: C.muted, letterSpacing: '0.12em', marginBottom: '8px' },
  previewStatVal: { fontFamily: 'var(--mono)', fontSize: '22px', fontWeight: '700' },
  feedWrap: { display: 'flex', flexDirection: 'column' },
  feedRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: `1px solid ${C.border}`, paddingLeft: '13px', gap: '12px' },
  feedType: { fontFamily: 'var(--mono)', fontSize: '12px', color: C.text },
  feedFlag: { fontFamily: 'var(--mono)', fontSize: '10px', fontWeight: '700', letterSpacing: '0.1em', marginLeft: 'auto' },
  feedRisk: { fontFamily: 'var(--mono)', fontSize: '10px', color: C.muted, marginLeft: '12px' },

  topoCard: { background: C.bg2, border: `1px solid ${C.border2}`, borderRadius: '12px', padding: '32px' },
  analyticsCard: { background: C.bg2, border: `1px solid ${C.border2}`, borderRadius: '12px', padding: '32px' },
  analyticsTitle: { fontFamily: 'var(--mono)', fontSize: '11px', color: C.muted, letterSpacing: '0.08em', marginBottom: '24px' },
  barChart: { display: 'flex', alignItems: 'flex-end', gap: '8px', height: '130px' },
  barLabel: { fontFamily: 'var(--mono)', fontSize: '9px', color: C.muted },

  ctaBanner: { background: C.text, position: 'relative', zIndex: 1 },
  ctaBannerInner: { maxWidth: '1100px', margin: '0 auto', padding: '80px 24px', textAlign: 'center' },
  ctaBannerBtn: { display: 'inline-flex', alignItems: 'center', gap: '8px', background: C.accentInverted, color: C.text, border: 'none', borderRadius: '6px', padding: '16px 32px', fontFamily: 'var(--sans)', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },

  footer: { background: C.bg, borderTop: `1px solid ${C.border}`, position: 'relative', zIndex: 1 },
  footerInner: { maxWidth: '1100px', margin: '0 auto', padding: '32px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' },
  footerCopy: { fontFamily: 'var(--mono)', fontSize: '11px', color: C.muted },
}
