import { useState } from 'react'
import { Shield, Eye, EyeOff, AlertCircle, KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react'
import { registerRequest } from '../hooks/useAlerts'

const C = {
  bg: '#000000',
  bg2: '#0a0a0a',
  bg3: '#141414',
  border: '#1f1f1f',
  border2: '#2e2e2e',
  text: '#ffffff',
  muted: '#737373',
  safe: '#a3e635',
  danger: '#f87171',
  dangerBg: 'rgba(248,113,113,0.08)',
  dangerBorder: 'rgba(248,113,113,0.3)',
}

export default function RegisterPage({ navigate }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [adminSecret, setAdminSecret] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [showSecret, setShowSecret] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await registerRequest(name, email, password, adminSecret)
      setSuccess(true)
      setTimeout(() => navigate('/login'), 1600)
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
            Join the<br />Inner<br />Circle.
          </h2>
          <p style={styles.brandSub}>
            Access requires authorization. Only verified administrators can provision accounts on this system.
          </p>
          <div style={styles.accessWarning}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: '10px', color: C.muted, letterSpacing: '0.08em' }}>
              ⚠ REGISTRATION KEY REQUIRED
            </span>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div style={styles.formPanel}>
        <div style={styles.card}>
          <p style={styles.subtitle}>ADMINISTRATOR REGISTRATION</p>
          <h3 style={{ fontFamily: 'var(--serif)', fontSize: '28px', fontWeight: '700', color: C.text, marginBottom: '32px', lineHeight: 1.2 }}>
            Create Account
          </h3>

          {success ? (
            <div style={styles.successBox}>
              <CheckCircle2 size={28} color={C.safe} />
              <p style={styles.successText}>Account created. Redirecting to login…</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ ...styles.form, opacity: loading ? 0.5 : 1, pointerEvents: loading ? 'none' : 'auto' }}>
              <label style={styles.label}>Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                style={styles.input}
                required
                autoComplete="name"
                disabled={loading}
              />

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
                  minLength={8}
                  autoComplete="new-password"
                  disabled={loading}
                />
                <button type="button" onClick={() => setShowPass((v) => !v)} style={styles.eyeBtn}>
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>

              <label style={styles.label}>Administrator Registration Key</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showSecret ? 'text' : 'password'}
                  value={adminSecret}
                  onChange={(e) => setAdminSecret(e.target.value)}
                  placeholder="Enter registration key"
                  style={{ ...styles.input, paddingRight: '44px' }}
                  required
                  autoComplete="off"
                  disabled={loading}
                />
                <button type="button" onClick={() => setShowSecret((v) => !v)} style={styles.eyeBtn}>
                  {showSecret ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <p style={styles.hint}>
                <KeyRound size={11} />
                <span>Issued privately by an existing ShadowGuard administrator.</span>
              </p>

              {error && (
                <div style={styles.errorBox}>
                  <AlertCircle size={13} />
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" style={styles.submitBtn} disabled={loading}>
                {loading ? 'REGISTERING…' : 'REGISTER'}
              </button>
            </form>
          )}

          <button style={styles.backLink} onClick={() => navigate('/login')}>
            <ArrowLeft size={12} />
            <span>Back to login</span>
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sg-reg-brand { display: none !important; }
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

  brandPanel: {
    flex: 1, background: C.bg2, borderRight: `1px solid ${C.border}`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '60px 48px', position: 'relative', zIndex: 1,
    className: 'sg-reg-brand',
  },
  brandContent: { maxWidth: '360px' },
  logoRow: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '48px' },
  shieldDot: { width: '8px', height: '8px', borderRadius: '50%', background: '#ffffff' },
  logoText: { fontFamily: 'var(--sans)', fontSize: '15px', fontWeight: '700', color: '#ffffff', letterSpacing: '0.04em' },
  brandTagline: { fontFamily: 'var(--serif)', fontSize: '52px', fontWeight: '700', lineHeight: '1.05', color: '#ffffff', marginBottom: '20px', letterSpacing: '-0.02em' },
  brandSub: { fontFamily: 'var(--sans)', fontSize: '14px', color: C.muted, lineHeight: '1.7', marginBottom: '32px' },
  accessWarning: { border: `1px solid ${C.border2}`, borderRadius: '6px', padding: '12px 16px', display: 'inline-block' },

  formPanel: {
    width: '440px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '40px 24px', position: 'relative', zIndex: 1, overflowY: 'auto',
  },
  card: { width: '100%', maxWidth: '380px' },
  subtitle: { fontFamily: 'var(--mono)', fontSize: '9px', color: C.muted, letterSpacing: '0.12em', marginBottom: '12px' },
  form: { display: 'flex', flexDirection: 'column', gap: '6px', transition: 'opacity 0.2s' },
  label: { fontFamily: 'var(--mono)', fontSize: '10px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: '12px', marginBottom: '4px' },
  input: { width: '100%', background: C.bg2, border: `1px solid ${C.border2}`, borderRadius: '6px', padding: '12px 14px', color: C.text, fontFamily: 'var(--mono)', fontSize: '13px', outline: 'none', transition: 'border-color 0.2s' },
  eyeBtn: { position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: C.muted, cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  hint: { display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--mono)', fontSize: '10px', color: C.muted, marginTop: '6px', lineHeight: '1.5' },
  errorBox: { display: 'flex', alignItems: 'center', gap: '7px', background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: '6px', padding: '10px 12px', color: C.danger, fontFamily: 'var(--mono)', fontSize: '12px', marginTop: '8px' },
  submitBtn: { marginTop: '20px', width: '100%', background: C.text, border: 'none', borderRadius: '6px', padding: '14px', color: C.bg, fontFamily: 'var(--mono)', fontSize: '12px', fontWeight: '700', letterSpacing: '0.1em', cursor: 'pointer' },
  backLink: { marginTop: '22px', display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'center', width: '100%', background: 'none', border: 'none', color: C.muted, fontFamily: 'var(--mono)', fontSize: '11px', cursor: 'pointer', letterSpacing: '0.03em' },
  successBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', padding: '32px 0' },
  successText: { fontFamily: 'var(--mono)', fontSize: '12px', color: C.text, textAlign: 'center' },
}