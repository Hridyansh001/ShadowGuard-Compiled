import { useState, useCallback, useEffect } from 'react'
import { Shield, Scan, Ban, AlertTriangle, TrendingUp } from 'lucide-react'
import LandingPage from './components/LandingPage'
import LoginPage from './components/LoginPage'
import RegisterPage from './components/RegisterPage'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import StatsCard from './components/StatsCard'
import ThreatChart from './components/ThreatChart'
import ThreatTrend from './components/ThreatTrend'
import SystemHealth from './components/SystemHealth'
import AlertFeed from './components/AlertFeed'
import DetectionPipeline from './components/DetectionPipeline'
import ActivityHeatmap from './components/ActivityHeatmap'
import TopRisksPanel from './components/TopRisksPanel'
import SidePanel from './components/SidePanel'
import { ThreatsMode, AnalyticsMode, NetworkMode, ReportsMode, SettingsMode } from './components/ModeViews'
import { useAlerts } from './hooks/useAlerts'
import { useRouter } from './hooks/useRouter'

export default function App() {
  const { path, navigate } = useRouter()
  const [activeMode, setActiveMode] = useState('overview')

  const [token, setToken] = useState(() => {
    const saved = sessionStorage.getItem('sg_token')
    const expiry = sessionStorage.getItem('sg_expiry')
    if (saved && expiry && Date.now() < Number(expiry)) return saved
    sessionStorage.clear()
    return null
  })

  function handleLogin(newToken) {
    const TIMEOUT_MS = 30 * 60 * 1000
    sessionStorage.setItem('sg_token', newToken)
    sessionStorage.setItem('sg_expiry', Date.now() + TIMEOUT_MS)
    setToken(newToken)
    navigate('/dashboard')
  }

  const logout = useCallback(() => {
    sessionStorage.removeItem('sg_token')
    sessionStorage.removeItem('sg_expiry')
    setToken(null)
    navigate('/')
  }, [navigate])

  const [theme, setTheme] = useState(() => localStorage.getItem('sg_theme') || 'dark')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('sg_theme', theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  // Simulator & Settings Customizations States
  const [simulatedAlerts, setSimulatedAlerts] = useState([])
  const [simulationActive, setSimulationActive] = useState(false)
  const [accentColor, setAccentColor] = useState(() => localStorage.getItem('sg_accent') || 'orange')
  const [toast, setToast] = useState(null)
  const [simulatedNewCount, setSimulatedNewCount] = useState(0)

  const [adminProfile, setAdminProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('sg_admin_profile')
      if (saved) return JSON.parse(saved)
    } catch {}
    return { name: 'Admin-01', email: 'admin@shadowguard.sec', role: 'Security Administrator' }
  })

  useEffect(() => {
    localStorage.setItem('sg_admin_profile', JSON.stringify(adminProfile))
  }, [adminProfile])

  // Toast feedback helper
  const showToast = useCallback((message) => {
    setToast(message)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(timer)
  }, [toast])

  // Manage Accent Color Variables
  useEffect(() => {
    const accentColorsMap = {
      dark: {
        orange: { accent: '#f97316', accent2: '#fb923c', cyan: '#fdba74' },
        cyan:   { accent: '#06b6d4', accent2: '#22d3ee', cyan: '#67e8f9' },
        green:  { accent: '#10b981', accent2: '#34d399', cyan: '#6ee7b7' },
        pink:   { accent: '#ec4899', accent2: '#f472b6', cyan: '#f9a8d4' },
        amber:  { accent: '#f59e0b', accent2: '#fbbf24', cyan: '#fde047' },
      },
      light: {
        orange: { accent: '#ea580c', accent2: '#c2410c', cyan: '#ea580c' },
        cyan:   { accent: '#0891b2', accent2: '#0e7490', cyan: '#0891b2' },
        green:  { accent: '#059669', accent2: '#047857', cyan: '#059669' },
        pink:   { accent: '#db2777', accent2: '#be185d', cyan: '#db2777' },
        amber:  { accent: '#d97706', accent2: '#b45309', cyan: '#d97706' },
      }
    }
    const palette = accentColorsMap[theme]?.[accentColor] || accentColorsMap.dark.orange
    document.documentElement.style.setProperty('--accent', palette.accent)
    document.documentElement.style.setProperty('--accent2', palette.accent2)
    document.documentElement.style.setProperty('--cyan', palette.cyan)
    localStorage.setItem('sg_accent', accentColor)
  }, [theme, accentColor])

  // Manual & automated threat trigger
  const handleTriggerMockAlert = useCallback((type) => {
    let alertData = {}
    if (type === 'SAFE') {
      alertData = {
        verdict: 'SAFE',
        riskScore: Math.floor(Math.random() * 20),
        topReasons: ['HTTPS_VALIDATION'],
        mask: 'Successful secure request transfer over HTTPS',
        text: 'Verified client certificate match for corporate gateway access',
        requestMethod: 'GET',
        uri: '/api/v1/health',
        country: 'US',
      }
    } else if (type === 'DDoS') {
      alertData = {
        verdict: 'BLOCKED',
        riskScore: 95 + Math.floor(Math.random() * 6),
        topReasons: ['DOS', 'DDoS Attack'],
        mask: `DDoS flood mitigation active: ${10000 + Math.floor(Math.random()*15000)} req/sec detected`,
        text: 'Rate limiting threshold exceeded on endpoint /api/v1/auth',
        requestMethod: 'POST',
        uri: '/api/v1/auth',
        country: 'RU',
      }
    } else if (type === 'SQL_INJECTION') {
      alertData = {
        verdict: 'WARNING',
        riskScore: 70 + Math.floor(Math.random() * 15),
        topReasons: ['SQL_INJECTION', 'OWASP Top 10'],
        mask: 'SQL Injection attempt block: SELECT * FROM admin WHERE \'1\'=\'1\'',
        text: 'SQL payload detected in query parameter "id": 1; DROP TABLE users;--',
        requestMethod: 'GET',
        uri: '/api/v1/users',
        country: 'CN',
      }
    } else if (type === 'MALWARE') {
      alertData = {
        verdict: 'BLOCKED',
        riskScore: 85 + Math.floor(Math.random() * 16),
        topReasons: ['MALWARE', 'Trojan Execution'],
        mask: 'Malicious signature match in dynamic payload: Trojan.Win32.Save.a',
        text: 'Prevented process execution: suspicious curl command executing shell scripts',
        requestMethod: 'POST',
        uri: '/api/upload',
        country: 'KP',
      }
    } else if (type === 'BRUTE_FORCE') {
      alertData = {
        verdict: 'WARNING',
        riskScore: 50 + Math.floor(Math.random() * 20),
        topReasons: ['BRUTE_FORCE', 'Auth Failure'],
        mask: `Brute force warning: ${30 + Math.floor(Math.random()*40)} login attempts from single IP`,
        text: 'Repetitive authentication failure on administrator login page',
        requestMethod: 'POST',
        uri: '/auth/login',
        country: 'UA',
      }
    }

    const newAlert = {
      ...alertData,
      id: `mock_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      userAgent: 'Mozilla/5.0 (Security Auditor v1.4)',
    }

    setSimulatedAlerts(prev => [newAlert, ...prev])
    setSimulatedNewCount(n => n + 1)
  }, [])

  // Auto simulation loop
  useEffect(() => {
    if (!simulationActive) return
    const interval = setInterval(() => {
      const types = ['DDoS', 'SQL_INJECTION', 'MALWARE', 'BRUTE_FORCE', 'SAFE']
      const selectedType = types[Math.floor(Math.random() * types.length)]
      handleTriggerMockAlert(selectedType)
      showToast(`Simulation Event: Generated mock ${selectedType} alert.`)
    }, 4000)
    return () => clearInterval(interval)
  }, [simulationActive, handleTriggerMockAlert, showToast])

  // Clear simulated new counts
  useEffect(() => {
    if (simulatedNewCount === 0) return
    const timer = setTimeout(() => setSimulatedNewCount(0), 3000)
    return () => clearTimeout(timer)
  }, [simulatedNewCount])

  // Fetch backend alerts
  const { alerts: backendAlerts, loading, syncTime, error, fetchData, stats: backendStats, newCount: backendNewCount } = useAlerts(token, logout)

  // Merge datasets
  const alerts = [...simulatedAlerts, ...backendAlerts].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
  const newCount = backendNewCount + simulatedNewCount

  // Recompute combined stats
  const stats = {
    total: alerts.length,
    blocked: alerts.filter((a) => a.verdict === 'BLOCKED').length,
    warning: alerts.filter((a) => a.verdict === 'WARNING').length,
    safe: alerts.filter((a) => a.verdict === 'SAFE').length,
    avgRisk: (() => {
      const scored = alerts.filter((a) => typeof a.riskScore === 'number')
      if (!scored.length) return 0
      return Math.round(scored.reduce((sum, a) => sum + a.riskScore, 0) / scored.length)
    })(),
  }

  useEffect(() => {
    if (path === '/dashboard' && !token) {
      navigate('/login', { replace: true })
    }
  }, [path, token, navigate])

  if (path === '/login') return <LoginPage onLogin={handleLogin} navigate={navigate} />
  if (path === '/register') return <RegisterPage navigate={navigate} />
  if (path !== '/dashboard') return <LandingPage navigate={navigate} isAuthenticated={!!token} />
  if (!token) return null

  const MODE_TITLES = {
    overview:  'Overview',
    threats:   'Threat Intelligence',
    analytics: 'Deep Analytics',
    network:   'Network Topology',
    reports:   'Audit Reports',
    settings:  'Account Settings',
  }

  return (
    <div style={styles.root}>
      <div style={styles.orbTop} />
      <div style={styles.orbSide} />

      <Header
        syncTime={syncTime}
        onRefresh={fetchData}
        onLogout={logout}
        loading={loading}
        newCount={newCount}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <style>{`
        @media (max-width: 900px) {
          .sg-sidebar { display: none !important; }
          .sg-shell { flex-direction: column !important; }
          .sg-stats { grid-template-columns: repeat(2, 1fr) !important; }
          .sg-trend-row { grid-template-columns: 1fr !important; }
          .sg-widgets-row { grid-template-columns: 1fr !important; }
          .sg-main { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* Shell: sidebar + main content */}
      <div className="sg-shell" style={styles.shell}>
        {/* Vertical sidebar */}
        <div className="sg-sidebar">
          <Sidebar activeMode={activeMode} onModeChange={setActiveMode} />
        </div>

        {/* Scrollable main content */}
        <main style={styles.main}>
          {/* Error banner */}
          {error && (
            <div style={styles.errorBanner}>
              <AlertTriangle size={13} />
              <span>{error}</span>
            </div>
          )}

          {/* Mode breadcrumb */}
          <div style={styles.breadcrumb}>
            <Shield size={12} color="var(--accent)" />
            <span style={styles.breadcrumbText}>ShadowGuard</span>
            <span style={styles.breadcrumbSep}>/</span>
            <span style={styles.breadcrumbActive}>{MODE_TITLES[activeMode]}</span>
          </div>

          {/* ── OVERVIEW ── */}
          {activeMode === 'overview' && (
            <>
              <DetectionPipeline alerts={alerts} loading={loading} />

              <div className="sg-stats" style={styles.statsGrid}>
                <StatsCard title="Total Scans"  value={stats.total}   variant="total"   icon={Scan} />
                <StatsCard title="Blocked"      value={stats.blocked} variant="blocked" icon={Ban} />
                <StatsCard title="Warnings"     value={stats.warning} variant="warning" icon={AlertTriangle} />
                <StatsCard title="Avg Risk"     value={stats.avgRisk} variant="safe"    icon={TrendingUp} />
              </div>

              {/* Trend + tabbed side panel */}
              <div className="sg-trend-row" style={styles.trendGrid}>
                <ThreatTrend alerts={alerts} />
                <SidePanel stats={stats} alerts={alerts} />
              </div>

              {/* Heatmap + top risks */}
              <div className="sg-widgets-row" style={styles.widgetsGrid}>
                <ActivityHeatmap alerts={alerts} />
                <TopRisksPanel alerts={alerts} />
              </div>

              {/* Chart + alert feed */}
              <div className="sg-main" style={styles.mainGrid}>
                <div style={styles.chartCol}>
                  <ThreatChart alerts={alerts} />
                  <div style={{ marginTop: '16px' }}>
                    <SystemHealth hasError={!!error} syncTime={syncTime} />
                  </div>
                </div>
                <div style={styles.feedCol}>
                  <AlertFeed alerts={alerts} />
                </div>
              </div>
            </>
          )}

          {/* ── THREATS ── */}
          {activeMode === 'threats' && (
            <ThreatsMode alerts={alerts} stats={stats} />
          )}

          {/* ── ANALYTICS ── */}
          {activeMode === 'analytics' && (
            <AnalyticsMode alerts={alerts} stats={stats} />
          )}

          {/* ── NETWORK ── */}
          {activeMode === 'network' && (
            <NetworkMode alerts={alerts} stats={stats} />
          )}

          {/* ── REPORTS ── */}
          {activeMode === 'reports' && (
            <ReportsMode alerts={alerts} stats={stats} />
          )}

          {/* ── SETTINGS ── */}
          {activeMode === 'settings' && (
            <SettingsMode
              simulationActive={simulationActive}
              onToggleSimulation={() => setSimulationActive(s => !s)}
              onTriggerMockAlert={handleTriggerMockAlert}
              onShowNotification={showToast}
              accentColor={accentColor}
              onChangeAccent={setAccentColor}
              adminProfile={adminProfile}
              setAdminProfile={setAdminProfile}
            />
          )}
        </main>
      </div>

      {/* Floating feedback toast */}
      {toast && (
        <div style={styles.toast}>
          <div style={{
            width: '6px', height: '6px', borderRadius: '50%',
            background: 'var(--accent)', boxShadow: '0 0 6px var(--accent)'
          }} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}

const styles = {
  root: {
    minHeight: '100vh',
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  orbTop: {
    position: 'fixed', top: '-320px', left: '50%', transform: 'translateX(-50%)',
    width: '900px', height: '600px', borderRadius: '50%',
    background: 'radial-gradient(ellipse at center, rgba(249,115,22,0.16) 0%, rgba(251,146,60,0.05) 45%, transparent 70%)',
    filter: 'blur(20px)', pointerEvents: 'none', zIndex: 0,
  },
  orbSide: {
    position: 'fixed', top: '40%', right: '-260px',
    width: '600px', height: '600px', borderRadius: '50%',
    background: 'radial-gradient(ellipse at center, rgba(251,146,60,0.08) 0%, transparent 70%)',
    filter: 'blur(30px)', pointerEvents: 'none', zIndex: 0,
  },
  shell: {
    display: 'flex',
    flex: 1,
    position: 'relative',
    zIndex: 1,
  },
  main: {
    flex: 1,
    minWidth: 0,
    padding: '16px 20px 48px',
    overflowX: 'hidden',
  },
  errorBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'var(--blocked-bg)',
    border: '1px solid var(--blocked-border)',
    borderRadius: '8px',
    padding: '12px 16px',
    fontFamily: 'var(--mono)',
    fontSize: '12px',
    color: 'var(--blocked)',
    marginBottom: '16px',
  },
  breadcrumb: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginBottom: '16px',
  },
  breadcrumbText: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--muted)',
  },
  breadcrumbSep: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--border2)',
  },
  breadcrumbActive: {
    fontFamily: 'var(--mono)',
    fontSize: '10px',
    color: 'var(--accent)',
    fontWeight: '700',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '14px',
    marginBottom: '20px',
  },
  trendGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 300px',
    gap: '16px',
    marginBottom: '20px',
    alignItems: 'start',
  },
  widgetsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    marginBottom: '20px',
    alignItems: 'start',
  },
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: '320px 1fr',
    gap: '20px',
    alignItems: 'start',
  },
  chartCol: {
    position: 'sticky',
    top: '16px',
    minWidth: 0,
  },
  feedCol: {
    minWidth: 0,
  },
  toast: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    background: 'color-mix(in srgb, var(--bg2) 90%, transparent)',
    border: '1px solid var(--accent)',
    borderRadius: '8px',
    padding: '12px 20px',
    color: 'var(--text)',
    fontFamily: 'var(--mono)',
    fontSize: '12px',
    boxShadow: '0 0 20px rgba(249,115,22,0.25), 0 4px 12px rgba(0,0,0,0.5)',
    backdropFilter: 'blur(8px)',
    zIndex: 2000,
    animation: 'fadeIn 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
}

// import { useState, useCallback, useEffect } from 'react'
// import { Shield, Scan, Ban, AlertTriangle, TrendingUp } from 'lucide-react'
// import LandingPage from './components/LandingPage'
// import LoginPage from './components/LoginPage'
// import RegisterPage from './components/RegisterPage'
// import Header from './components/Header'
// import Sidebar from './components/Sidebar'
// import StatsCard from './components/StatsCard'
// import ThreatChart from './components/ThreatChart'
// import ThreatTrend from './components/ThreatTrend'
// import SystemHealth from './components/SystemHealth'
// import AlertFeed from './components/AlertFeed'
// import DetectionPipeline from './components/DetectionPipeline'
// import ActivityHeatmap from './components/ActivityHeatmap'
// import TopRisksPanel from './components/TopRisksPanel'
// import SidePanel from './components/SidePanel'
// import { ThreatsMode, AnalyticsMode, NetworkMode, ReportsMode, SettingsMode } from './components/ModeViews'
// import { useAlerts } from './hooks/useAlerts'
// import { useRouter } from './hooks/useRouter'

// export default function App() {
//   const { path, navigate } = useRouter()
//   const [activeMode, setActiveMode] = useState('overview')

//   const [token, setToken] = useState(() => {
//     const saved = sessionStorage.getItem('sg_token')
//     const expiry = sessionStorage.getItem('sg_expiry')
//     if (saved && expiry && Date.now() < Number(expiry)) return saved
//     sessionStorage.clear()
//     return null
//   })

//   function handleLogin(newToken) {
//     const TIMEOUT_MS = 30 * 60 * 1000
//     sessionStorage.setItem('sg_token', newToken)
//     sessionStorage.setItem('sg_expiry', Date.now() + TIMEOUT_MS)
//     setToken(newToken)
//     navigate('/dashboard')
//   }

//   const logout = useCallback(() => {
//     sessionStorage.removeItem('sg_token')
//     sessionStorage.removeItem('sg_expiry')
//     setToken(null)
//     navigate('/')
//   }, [navigate])

//   const [theme, setTheme] = useState(() => localStorage.getItem('sg_theme') || 'dark')

//   useEffect(() => {
//     document.documentElement.setAttribute('data-theme', theme)
//     localStorage.setItem('sg_theme', theme)
//   }, [theme])

//   const toggleTheme = useCallback(() => {
//     setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
//   }, [])

//   // Simulator & Settings Customizations States
//   const [simulatedAlerts, setSimulatedAlerts] = useState([])
//   const [simulationActive, setSimulationActive] = useState(false)
//   const [accentColor, setAccentColor] = useState(() => localStorage.getItem('sg_accent') || 'red')
//   const [toast, setToast] = useState(null)
//   const [simulatedNewCount, setSimulatedNewCount] = useState(0)

//   const [adminProfile, setAdminProfile] = useState(() => {
//     try {
//       const saved = localStorage.getItem('sg_admin_profile')
//       if (saved) return JSON.parse(saved)
//     } catch {}
//     return { name: 'Admin-01', email: 'admin@shadowguard.sec', role: 'Security Administrator' }
//   })

//   useEffect(() => {
//     localStorage.setItem('sg_admin_profile', JSON.stringify(adminProfile))
//   }, [adminProfile])

//   // Toast feedback helper
//   const showToast = useCallback((message) => {
//     setToast(message)
//   }, [])

//   useEffect(() => {
//     if (!toast) return
//     const timer = setTimeout(() => setToast(null), 3000)
//     return () => clearTimeout(timer)
//   }, [toast])

//   // Accent color is now managed via CSS variables only, no JS override needed.
//   useEffect(() => {
//     localStorage.setItem('sg_accent', accentColor)
//   }, [accentColor])

//   // Manual & automated threat trigger
//   const handleTriggerMockAlert = useCallback((type) => {
//     let alertData = {}
//     if (type === 'SAFE') {
//       alertData = {
//         verdict: 'SAFE',
//         riskScore: Math.floor(Math.random() * 20),
//         topReasons: ['HTTPS_VALIDATION'],
//         mask: 'Successful secure request transfer over HTTPS',
//         text: 'Verified client certificate match for corporate gateway access',
//         requestMethod: 'GET',
//         uri: '/api/v1/health',
//         country: 'US',
//       }
//     } else if (type === 'DDoS') {
//       alertData = {
//         verdict: 'BLOCKED',
//         riskScore: 95 + Math.floor(Math.random() * 6),
//         topReasons: ['DOS', 'DDoS Attack'],
//         mask: `DDoS flood mitigation active: ${10000 + Math.floor(Math.random()*15000)} req/sec detected`,
//         text: 'Rate limiting threshold exceeded on endpoint /api/v1/auth',
//         requestMethod: 'POST',
//         uri: '/api/v1/auth',
//         country: 'RU',
//       }
//     } else if (type === 'SQL_INJECTION') {
//       alertData = {
//         verdict: 'WARNING',
//         riskScore: 70 + Math.floor(Math.random() * 15),
//         topReasons: ['SQL_INJECTION', 'OWASP Top 10'],
//         mask: 'SQL Injection attempt block: SELECT * FROM admin WHERE \'1\'=\'1\'',
//         text: 'SQL payload detected in query parameter "id": 1; DROP TABLE users;--',
//         requestMethod: 'GET',
//         uri: '/api/v1/users',
//         country: 'CN',
//       }
//     } else if (type === 'MALWARE') {
//       alertData = {
//         verdict: 'BLOCKED',
//         riskScore: 85 + Math.floor(Math.random() * 16),
//         topReasons: ['MALWARE', 'Trojan Execution'],
//         mask: 'Malicious signature match in dynamic payload: Trojan.Win32.Save.a',
//         text: 'Prevented process execution: suspicious curl command executing shell scripts',
//         requestMethod: 'POST',
//         uri: '/api/upload',
//         country: 'KP',
//       }
//     } else if (type === 'BRUTE_FORCE') {
//       alertData = {
//         verdict: 'WARNING',
//         riskScore: 50 + Math.floor(Math.random() * 20),
//         topReasons: ['BRUTE_FORCE', 'Auth Failure'],
//         mask: `Brute force warning: ${30 + Math.floor(Math.random()*40)} login attempts from single IP`,
//         text: 'Repetitive authentication failure on administrator login page',
//         requestMethod: 'POST',
//         uri: '/auth/login',
//         country: 'UA',
//       }
//     }

//     const newAlert = {
//       ...alertData,
//       id: `mock_${Math.random().toString(36).substr(2, 9)}`,
//       timestamp: new Date().toISOString(),
//       ipAddress: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
//       userAgent: 'Mozilla/5.0 (Security Auditor v1.4)',
//     }

//     setSimulatedAlerts(prev => [newAlert, ...prev])
//     setSimulatedNewCount(n => n + 1)
//   }, [])

//   // Auto simulation loop
//   useEffect(() => {
//     if (!simulationActive) return
//     const interval = setInterval(() => {
//       const types = ['DDoS', 'SQL_INJECTION', 'MALWARE', 'BRUTE_FORCE', 'SAFE']
//       const selectedType = types[Math.floor(Math.random() * types.length)]
//       handleTriggerMockAlert(selectedType)
//       showToast(`Simulation Event: Generated mock ${selectedType} alert.`)
//     }, 4000)
//     return () => clearInterval(interval)
//   }, [simulationActive, handleTriggerMockAlert, showToast])

//   // Clear simulated new counts
//   useEffect(() => {
//     if (simulatedNewCount === 0) return
//     const timer = setTimeout(() => setSimulatedNewCount(0), 3000)
//     return () => clearTimeout(timer)
//   }, [simulatedNewCount])

//   // Fetch backend alerts
//   const { alerts: backendAlerts, loading, syncTime, error, fetchData, stats: backendStats, newCount: backendNewCount } = useAlerts(token, logout)

//   // Merge datasets
//   const alerts = [...simulatedAlerts, ...backendAlerts].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
//   const newCount = backendNewCount + simulatedNewCount

//   // Recompute combined stats
//   const stats = {
//     total: alerts.length,
//     blocked: alerts.filter((a) => a.verdict === 'BLOCKED').length,
//     warning: alerts.filter((a) => a.verdict === 'WARNING').length,
//     safe: alerts.filter((a) => a.verdict === 'SAFE').length,
//     avgRisk: (() => {
//       const scored = alerts.filter((a) => typeof a.riskScore === 'number')
//       if (!scored.length) return 0
//       return Math.round(scored.reduce((sum, a) => sum + a.riskScore, 0) / scored.length)
//     })(),
//   }

//   useEffect(() => {
//     if (path === '/dashboard' && !token) {
//       navigate('/login', { replace: true })
//     }
//   }, [path, token, navigate])

//   if (path === '/login') return <LoginPage onLogin={handleLogin} navigate={navigate} />
//   if (path === '/register') return <RegisterPage navigate={navigate} />
//   if (path !== '/dashboard') return <LandingPage navigate={navigate} isAuthenticated={!!token} />
//   if (!token) return null

//   const MODE_TITLES = {
//     overview:  'Overview',
//     threats:   'Threat Intelligence',
//     analytics: 'Deep Analytics',
//     network:   'Network Topology',
//     reports:   'Audit Reports',
//     settings:  'Account Settings',
//   }

//   return (
//     <div style={styles.root}>

//       <Header
//         syncTime={syncTime}
//         onRefresh={fetchData}
//         onLogout={logout}
//         loading={loading}
//         newCount={newCount}
//         theme={theme}
//         onToggleTheme={toggleTheme}
//       />

//       <style>{`
//         @media (max-width: 900px) {
//           .sg-sidebar { display: none !important; }
//           .sg-shell { flex-direction: column !important; }
//           .sg-stats { grid-template-columns: repeat(2, 1fr) !important; }
//           .sg-trend-row { grid-template-columns: 1fr !important; }
//           .sg-widgets-row { grid-template-columns: 1fr !important; }
//           .sg-main { grid-template-columns: 1fr !important; }
//         }
//       `}</style>

//       {/* Shell: sidebar + main content */}
//       <div className="sg-shell" style={styles.shell}>
//         {/* Vertical sidebar */}
//         <div className="sg-sidebar">
//           <Sidebar activeMode={activeMode} onModeChange={setActiveMode} />
//         </div>

//         {/* Scrollable main content */}
//         <main style={styles.main}>
//           {/* Error banner */}
//           {error && (
//             <div style={styles.errorBanner}>
//               <AlertTriangle size={13} />
//               <span>{error}</span>
//             </div>
//           )}

//           {/* Mode breadcrumb */}
//           <div style={styles.breadcrumb}>
//             <span style={styles.breadcrumbText}>ShadowGuard</span>
//             <span style={styles.breadcrumbSep}>/</span>
//             <span style={styles.breadcrumbActive}>{MODE_TITLES[activeMode]}</span>
//           </div>

//           {/* ── OVERVIEW ── */}
//           {activeMode === 'overview' && (
//             <>
//               <DetectionPipeline alerts={alerts} loading={loading} />

//               <div className="sg-stats" style={styles.statsGrid}>
//                 <StatsCard title="Total Scans"  value={stats.total}   variant="total"   icon={Scan} />
//                 <StatsCard title="Blocked"      value={stats.blocked} variant="blocked" icon={Ban} />
//                 <StatsCard title="Warnings"     value={stats.warning} variant="warning" icon={AlertTriangle} />
//                 <StatsCard title="Avg Risk"     value={stats.avgRisk} variant="safe"    icon={TrendingUp} />
//               </div>

//               {/* Trend + tabbed side panel */}
//               <div className="sg-trend-row" style={styles.trendGrid}>
//                 <ThreatTrend alerts={alerts} />
//                 <SidePanel stats={stats} alerts={alerts} />
//               </div>

//               {/* Heatmap + top risks */}
//               <div className="sg-widgets-row" style={styles.widgetsGrid}>
//                 <ActivityHeatmap alerts={alerts} />
//                 <TopRisksPanel alerts={alerts} />
//               </div>

//               {/* Chart + alert feed */}
//               <div className="sg-main" style={styles.mainGrid}>
//                 <div style={styles.chartCol}>
//                   <ThreatChart alerts={alerts} />
//                   <div style={{ marginTop: '16px' }}>
//                     <SystemHealth hasError={!!error} syncTime={syncTime} />
//                   </div>
//                 </div>
//                 <div style={styles.feedCol}>
//                   <AlertFeed alerts={alerts} />
//                 </div>
//               </div>
//             </>
//           )}

//           {/* ── THREATS ── */}
//           {activeMode === 'threats' && (
//             <ThreatsMode alerts={alerts} stats={stats} />
//           )}

//           {/* ── ANALYTICS ── */}
//           {activeMode === 'analytics' && (
//             <AnalyticsMode alerts={alerts} stats={stats} />
//           )}

//           {/* ── NETWORK ── */}
//           {activeMode === 'network' && (
//             <NetworkMode alerts={alerts} stats={stats} />
//           )}

//           {/* ── REPORTS ── */}
//           {activeMode === 'reports' && (
//             <ReportsMode alerts={alerts} stats={stats} />
//           )}

//           {/* ── SETTINGS ── */}
//           {activeMode === 'settings' && (
//             <SettingsMode
//               simulationActive={simulationActive}
//               onToggleSimulation={() => setSimulationActive(s => !s)}
//               onTriggerMockAlert={handleTriggerMockAlert}
//               onShowNotification={showToast}
//               accentColor={accentColor}
//               onChangeAccent={setAccentColor}
//               adminProfile={adminProfile}
//               setAdminProfile={setAdminProfile}
//             />
//           )}
//         </main>
//       </div>

//       {/* Floating feedback toast */}
//       {toast && (
//         <div style={styles.toast} className="glass-panel">
//           <div style={{
//             width: '6px', height: '6px', borderRadius: '50%',
//             background: 'var(--accent)', boxShadow: '0 0 8px var(--accent)'
//           }} />
//           <span>{toast}</span>
//         </div>
//       )}
//     </div>
//   )
// }

// const styles = {
//   root: {
//     minHeight: '100vh',
//     position: 'relative',
//     zIndex: 1,
//     display: 'flex',
//     flexDirection: 'column',
//   },
//   shell: {
//     display: 'flex',
//     flex: 1,
//     position: 'relative',
//     zIndex: 1,
//   },
//   main: {
//     flex: 1,
//     minWidth: 0,
//     padding: '16px 20px 48px',
//     overflowX: 'hidden',
//   },
//   errorBanner: {
//     display: 'flex',
//     alignItems: 'center',
//     gap: '8px',
//     background: 'var(--blocked-bg)',
//     border: '1px solid var(--blocked-border)',
//     borderRadius: '8px',
//     padding: '12px 16px',
//     fontFamily: 'var(--mono)',
//     fontSize: '12px',
//     color: 'var(--blocked)',
//     marginBottom: '16px',
//   },
//   breadcrumb: {
//     display: 'flex',
//     alignItems: 'center',
//     gap: '6px',
//     marginBottom: '20px',
//     paddingBottom: '16px',
//     borderBottom: '1px solid var(--border)',
//   },
//   breadcrumbText: {
//     fontFamily: 'var(--mono)',
//     fontSize: '10px',
//     color: 'var(--muted)',
//   },
//   breadcrumbSep: {
//     fontFamily: 'var(--mono)',
//     fontSize: '10px',
//     color: 'var(--border2)',
//   },
//   breadcrumbActive: {
//     fontFamily: 'var(--mono)',
//     fontSize: '10px',
//     color: 'var(--text)',
//     fontWeight: '700',
//     letterSpacing: '0.04em',
//   },
//   statsGrid: {
//     display: 'grid',
//     gridTemplateColumns: 'repeat(4, 1fr)',
//     gap: '14px',
//     marginBottom: '20px',
//   },
//   trendGrid: {
//     display: 'grid',
//     gridTemplateColumns: '1fr 300px',
//     gap: '16px',
//     marginBottom: '20px',
//     alignItems: 'start',
//   },
//   widgetsGrid: {
//     display: 'grid',
//     gridTemplateColumns: '1fr 1fr',
//     gap: '16px',
//     marginBottom: '20px',
//     alignItems: 'start',
//   },
//   mainGrid: {
//     display: 'grid',
//     gridTemplateColumns: '320px 1fr',
//     gap: '20px',
//     alignItems: 'start',
//   },
//   chartCol: {
//     position: 'sticky',
//     top: '16px',
//     minWidth: 0,
//   },
//   feedCol: {
//     minWidth: 0,
//   },
//   toast: {
//     position: 'fixed',
//     bottom: '24px',
//     right: '24px',
//     borderRadius: '8px',
//     padding: '12px 20px',
//     color: 'var(--text)',
//     fontFamily: 'var(--sans)',
//     fontSize: '13px',
//     zIndex: 2000,
//     animation: 'fadeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
//     display: 'flex',
//     alignItems: 'center',
//     gap: '10px',
//   },
// }