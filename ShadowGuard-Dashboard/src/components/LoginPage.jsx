import { useState, useEffect } from 'react'
import { Shield, Eye, EyeOff, AlertCircle, Lock, ArrowRight } from 'lucide-react'
import { loginRequest } from '../hooks/useAlerts'

const C = {
  bg: '#000000',
  bg2: '#0a0a0a',
  bg3: '#141414',
  border: '#1f1f1f',
  border2: '#2e2e2e',
  text: '#ffffff',
  muted: '#737373',
  danger: '#f87171',
  dangerBg: 'rgba(248,113,113,0.08)',
  dangerBorder: 'rgba(248,113,113,0.3)',
  safe: '#a3e635',
}

const LOADING_STEPS = [
  'Verifying credentials…',
  'Checking permissions…',
  'Establishing secure session…',
  'Loading console…',
]

export default function LoginPage({ onLogin, navigate }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!loading) { setLoadingStep(0); setProgress(0); return }
    let step = 0
    const stepInterval = setInterval(() => {
      step = Math.min(step + 1, LOADING_STEPS.length - 1)
      setLoadingStep(step)
    }, 600)
    let p = 0
    const progInterval = setInterval(() => {
      p = Math.min(p + 2, 90)
      setProgress(p)
    }, 50)
    return () => { clearInterval(stepInterval); clearInterval(progInterval) }
  }, [loading])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const data = await loginRequest(email, password)
      setProgress(100)
      setTimeout(() => onLogin(data.token), 300)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.scanline} />

      {/* Left brand panel */}
      <div style={styles.brandPanel}>
        <div style={styles.brandContent}>
          <div style={styles.logoRow}>
            <div style={styles.shieldDot} />
            <span style={styles.logoText}>ShadowGuard</span>
          </div>
          <h2 style={styles.brandTagline}>
            Command.<br />Control.<br />Protect.
          </h2>
          <p style={styles.brandSub}>
            Your security infrastructure, unified in a single, battle-tested console.
          </p>

          {/* Mini terminal */}
          <div style={styles.miniTerm}>
            <div style={styles.miniTermBar}>
              <span style={{ color: C.danger, marginRight: 6 }}>●</span>
              <span style={{ color: C.safe, marginRight: 6 }}>●</span>
              <span style={{ color: '#facc15' }}>●</span>
            </div>
            <div style={styles.miniTermBody}>
              <span style={{ color: C.muted }}>$</span> sg connect --env prod<br />
              <span style={{ color: C.safe }}>✓</span> Secure channel established<br />
              <span style={{ color: C.muted }}>$</span> sg status<br />
              <span style={{ color: C.text }}>● System operational</span><br />
              <span style={{ color: '#facc15' }}>● 3 active alerts</span><br />
              <span style={{ color: C.muted }}>$</span> <span style={{ animation: 'blink 1s infinite' }}>_</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div style={styles.formPanel}>
        <div style={styles.card}>
          <p style={styles.subtitle}>ADMIN CONSOLE — RESTRICTED ACCESS</p>
          <h3 style={{ fontFamily: 'var(--serif)', fontSize: '28px', fontWeight: '700', color: C.text, marginBottom: '32px', lineHeight: 1.2 }}>
            Sign In
          </h3>

          {/* Loading overlay */}
          {loading && (
            <div style={styles.loadingOverlay}>
              <div style={styles.progressTrack}>
                <div style={{ ...styles.progressBar, width: `${progress}%` }} />
              </div>
              <div style={styles.loadingContent}>
                <Shield size={32} color={C.text} />
                <div style={styles.loadingStep}>{LOADING_STEPS[loadingStep]}</div>
                <div style={styles.dotsRow}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{ ...styles.dot, animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{ ...styles.form, opacity: loading ? 0 : 1, pointerEvents: loading ? 'none' : 'auto', transition: 'opacity 0.2s' }}
          >
            <label style={styles.label}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@shadowguard.io"
              style={styles.input}
              required
              autoComplete="email"
              disabled={loading}
            />

            <label style={styles.label}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                style={{ ...styles.input, paddingRight: '44px' }}
                required
                autoComplete="current-password"
                disabled={loading}
              />
              <button type="button" onClick={() => setShowPass((v) => !v)} style={styles.eyeBtn}>
                {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>

            {error && (
              <div style={styles.errorBox}>
                <AlertCircle size={13} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" style={styles.submitBtn} disabled={loading}>
              <Lock size={13} />
              <span>AUTHENTICATE</span>
            </button>
          </form>

          {navigate && (
            <div style={styles.linkRow}>
              <button type="button" style={styles.linkBtn} onClick={() => navigate('/')}>← Back</button>
              <button type="button" style={styles.linkBtn} onClick={() => navigate('/register')}>Need access?</button>
            </div>
          )}

          <p style={styles.footer}>
            Unauthorised access is prohibited and may be prosecuted.
          </p>
        </div>
      </div>

      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes dotBounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        @media (max-width: 768px) {
          .sg-login-brand { display: none !important; }
          .sg-login-form  { width: 100% !important; }
        }
      `}</style>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, display: 'flex',
    background: C.bg, overflow: 'hidden',
  },
  scanline: {
    position: 'fixed', inset: 0,
    background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.015) 2px, rgba(255,255,255,0.015) 4px)',
    pointerEvents: 'none', zIndex: 0,
  },

  /* Left brand panel */
  brandPanel: {
    flex: 1, background: C.bg2, borderRight: `1px solid ${C.border}`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '60px 48px', position: 'relative', zIndex: 1,
    className: 'sg-login-brand',
  },
  brandContent: { maxWidth: '380px' },
  logoRow: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '48px' },
  shieldDot: { width: '8px', height: '8px', borderRadius: '50%', background: '#ffffff' },
  logoText: { fontFamily: 'var(--sans)', fontSize: '15px', fontWeight: '700', color: '#ffffff', letterSpacing: '0.04em' },
  brandTagline: { fontFamily: 'var(--serif)', fontSize: '52px', fontWeight: '700', lineHeight: '1.05', color: '#ffffff', marginBottom: '20px', letterSpacing: '-0.02em' },
  brandSub: { fontFamily: 'var(--sans)', fontSize: '14px', color: C.muted, lineHeight: '1.7', marginBottom: '40px' },
  miniTerm: { background: C.bg3, border: `1px solid ${C.border2}`, borderRadius: '8px', overflow: 'hidden' },
  miniTermBar: { padding: '10px 14px', borderBottom: `1px solid ${C.border}`, background: 'rgba(0,0,0,0.5)' },
  miniTermBody: { padding: '16px 18px', fontFamily: 'var(--mono)', fontSize: '12px', color: C.text, lineHeight: '2' },

  /* Right form panel */
  formPanel: {
    width: '440px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '40px 24px', position: 'relative', zIndex: 1,
    overflowY: 'auto', className: 'sg-login-form',
  },
  card: {
    width: '100%', maxWidth: '380px',
    background: 'transparent',
    position: 'relative',
  },
  subtitle: { fontFamily: 'var(--mono)', fontSize: '9px', color: C.muted, letterSpacing: '0.12em', marginBottom: '12px' },
  form: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontFamily: 'var(--mono)', fontSize: '10px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '12px', marginBottom: '4px' },
  input: {
    width: '100%', background: C.bg2, border: `1px solid ${C.border2}`, borderRadius: '6px',
    padding: '12px 14px', color: C.text, fontFamily: 'var(--mono)', fontSize: '13px',
    outline: 'none', transition: 'border-color 0.15s',
  },
  eyeBtn: { position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: C.muted, cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  errorBox: {
    display: 'flex', alignItems: 'center', gap: '7px',
    background: C.dangerBg, border: `1px solid ${C.dangerBorder}`,
    borderRadius: '6px', padding: '10px 12px', color: C.danger,
    fontFamily: 'var(--mono)', fontSize: '12px', marginTop: '8px',
  },
  submitBtn: {
    marginTop: '20px', width: '100%', background: C.text, border: 'none',
    borderRadius: '6px', padding: '14px', color: C.bg, fontFamily: 'var(--mono)',
    fontSize: '12px', fontWeight: '700', letterSpacing: '0.1em', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    transition: 'opacity 0.15s',
  },
  linkRow: { display: 'flex', justifyContent: 'space-between', marginTop: '20px' },
  linkBtn: { background: 'none', border: 'none', color: C.muted, fontFamily: 'var(--mono)', fontSize: '11px', cursor: 'pointer', letterSpacing: '0.02em', padding: '4px' },
  footer: { marginTop: '24px', fontFamily: 'var(--mono)', fontSize: '9px', color: C.border2, textAlign: 'center', letterSpacing: '0.04em', lineHeight: '1.6' },

  loadingOverlay: {
    position: 'absolute', inset: 0, background: C.bg, zIndex: 10,
    display: 'flex', flexDirection: 'column', borderRadius: '8px', overflow: 'hidden',
  },
  progressTrack: { height: '2px', background: C.border, flexShrink: 0 },
  progressBar: { height: '100%', background: C.text, transition: 'width 0.15s ease' },
  loadingContent: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px', padding: '40px' },
  loadingStep: { fontFamily: 'var(--mono)', fontSize: '12px', color: C.muted, letterSpacing: '0.04em', textAlign: 'center', minHeight: '20px' },
  dotsRow: { display: 'flex', gap: '6px' },
  dot: { width: '6px', height: '6px', borderRadius: '50%', background: C.text, animation: 'dotBounce 1s ease-in-out infinite' },
}