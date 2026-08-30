import { Shield, LayoutDashboard, AlertOctagon, BarChart3, Network, FileText, Settings, ChevronRight } from 'lucide-react'
import { useState } from 'react'

const MODES = [
  { id: 'overview',   label: 'Overview',   icon: LayoutDashboard, desc: 'Dashboard home' },
  { id: 'threats',    label: 'Threats',    icon: AlertOctagon,    desc: 'Active threats' },
  { id: 'analytics', label: 'Analytics',  icon: BarChart3,       desc: 'Deep analytics' },
  { id: 'network',   label: 'Network',    icon: Network,         desc: 'Network map' },
  { id: 'reports',   label: 'Reports',    icon: FileText,        desc: 'Audit reports' },
]

export default function Sidebar({ activeMode, onModeChange }) {
  const [collapsed, setCollapsed] = useState(false)
  const [hovered, setHovered] = useState(null)
  const isSettingsActive = activeMode === 'settings'

  return (
    <aside style={{ ...styles.sidebar, width: collapsed ? '60px' : '220px' }}>
      {/* Brand mini */}
      <div style={styles.brandRow}>
        <div style={styles.shieldIcon}>
          <Shield size={14} color="var(--accent2)" />
        </div>
        {!collapsed && (
          <span style={styles.brandText}>
            Shadow<span style={{ color: 'var(--accent)' }}>Guard</span>
          </span>
        )}
        <button
          style={styles.collapseBtn}
          onClick={() => setCollapsed(c => !c)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronRight
            size={13}
            style={{
              transform: collapsed ? 'rotate(0deg)' : 'rotate(180deg)',
              transition: 'transform 0.25s ease',
              color: 'var(--muted)',
            }}
          />
        </button>
      </div>

      <div style={styles.divider} />

      {/* Nav items */}
      <nav style={styles.nav}>
        {MODES.map((mode) => {
          const Icon = mode.icon
          const isActive = activeMode === mode.id
          const isHov = hovered === mode.id
          return (
            <button
              key={mode.id}
              style={{
                ...styles.navItem,
                background: isActive
                  ? 'linear-gradient(135deg, rgba(249,115,22,0.18) 0%, rgba(251,146,60,0.08) 100%)'
                  : isHov
                  ? 'var(--bg3)'
                  : 'transparent',
                borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                color: isActive ? 'var(--accent)' : 'var(--muted)',
                justifyContent: collapsed ? 'center' : 'flex-start',
              }}
              onClick={() => onModeChange(mode.id)}
              onMouseEnter={() => setHovered(mode.id)}
              onMouseLeave={() => setHovered(null)}
              title={collapsed ? mode.label : undefined}
            >
              <div style={{ ...styles.iconWrap, color: isActive ? 'var(--accent)' : isHov ? 'var(--text)' : 'var(--muted)' }}>
                <Icon size={15} />
              </div>
              {!collapsed && (
                <div style={styles.labelWrap}>
                  <span style={{ ...styles.navLabel, color: isActive ? 'var(--accent)' : isHov ? 'var(--text)' : 'var(--muted)' }}>
                    {mode.label}
                  </span>
                  <span style={styles.navDesc}>{mode.desc}</span>
                </div>
              )}
              {isActive && !collapsed && (
                <div style={styles.activeDot} />
              )}
            </button>
          )
        })}
      </nav>

      <div style={styles.spacer} />

      {/* Bottom: Settings */}
      <div style={styles.divider} />
      <div style={{ padding: '8px' }}>
        <button
          onClick={() => onModeChange('settings')}
          style={{
            ...styles.navItem,
            justifyContent: collapsed ? 'center' : 'flex-start',
            color: isSettingsActive ? 'var(--accent)' : 'var(--muted)',
            borderLeft: isSettingsActive ? '2px solid var(--accent)' : '2px solid transparent',
            background: isSettingsActive
              ? 'linear-gradient(135deg, rgba(249,115,22,0.18) 0%, rgba(251,146,60,0.08) 100%)'
              : hovered === '__settings'
              ? 'var(--bg3)'
              : 'transparent',
          }}
          onMouseEnter={() => setHovered('__settings')}
          onMouseLeave={() => setHovered(null)}
          title="Settings"
        >
          <div style={{ ...styles.iconWrap, color: isSettingsActive ? 'var(--accent)' : hovered === '__settings' ? 'var(--text)' : 'var(--muted)' }}>
            <Settings size={15} />
          </div>
          {!collapsed && (
            <span style={{ ...styles.navLabel, color: isSettingsActive ? 'var(--accent)' : hovered === '__settings' ? 'var(--text)' : 'var(--muted)' }}>
              Settings
            </span>
          )}
        </button>
      </div>
    </aside>
  )
}

const styles = {
  sidebar: {
    background: 'color-mix(in srgb, var(--bg2) 97%, transparent)',
    borderRight: '1px solid var(--border)',
    backdropFilter: 'blur(12px)',
    display: 'flex',
    flexDirection: 'column',
    transition: 'width 0.25s ease',
    flexShrink: 0,
    overflowX: 'hidden',
    position: 'sticky',
    top: '57px',
    height: 'calc(100vh - 57px)',
    overflowY: 'auto',
  },
  brandRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '14px 10px 10px',
    overflow: 'hidden',
    minHeight: '52px',
  },
  shieldIcon: {
    width: '26px',
    height: '26px',
    background: 'var(--bg3)',
    border: '1px solid var(--border2)',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 0 10px rgba(249,115,22,0.15)',
  },
  brandText: {
    fontFamily: 'var(--sans)',
    fontSize: '13px',
    fontWeight: '800',
    whiteSpace: 'nowrap',
    flex: 1,
    overflow: 'hidden',
  },
  collapseBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginLeft: 'auto',
    borderRadius: '4px',
    transition: 'background 0.15s',
  },
  divider: {
    height: '1px',
    background: 'var(--border)',
    margin: '0 10px',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    padding: '8px',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px 8px',
    borderRadius: '7px',
    cursor: 'pointer',
    border: 'none',
    width: '100%',
    textAlign: 'left',
    transition: 'all 0.15s ease',
    overflow: 'hidden',
    position: 'relative',
  },
  iconWrap: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: '18px',
  },
  labelWrap: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1px',
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
  },
  navLabel: {
    fontFamily: 'var(--mono)',
    fontSize: '11px',
    fontWeight: '600',
    letterSpacing: '0.04em',
    whiteSpace: 'nowrap',
    transition: 'color 0.15s',
  },
  navDesc: {
    fontFamily: 'var(--mono)',
    fontSize: '9px',
    color: 'var(--border2)',
    whiteSpace: 'nowrap',
  },
  activeDot: {
    width: '5px',
    height: '5px',
    borderRadius: '50%',
    background: 'var(--accent)',
    boxShadow: '0 0 6px var(--accent)',
    flexShrink: 0,
    marginLeft: 'auto',
  },
  spacer: {
    flex: 1,
  },
}


// import { LayoutDashboard, AlertOctagon, BarChart3, Network, FileText, Settings, ChevronRight } from 'lucide-react'
// import { useState } from 'react'

// const MODES = [
//   { id: 'overview',   label: 'Overview',   icon: LayoutDashboard, desc: 'Dashboard home' },
//   { id: 'threats',    label: 'Threats',    icon: AlertOctagon,    desc: 'Active threats' },
//   { id: 'analytics', label: 'Analytics',  icon: BarChart3,       desc: 'Deep analytics' },
//   { id: 'network',   label: 'Network',    icon: Network,         desc: 'Network map' },
//   { id: 'reports',   label: 'Reports',    icon: FileText,        desc: 'Audit reports' },
// ]

// export default function Sidebar({ activeMode, onModeChange }) {
//   const [collapsed, setCollapsed] = useState(false)
//   const [hovered, setHovered] = useState(null)
//   const isSettingsActive = activeMode === 'settings'

//   return (
//     <aside style={{ ...styles.sidebar, width: collapsed ? '58px' : '210px' }}>
//       {/* Brand mini */}
//       <div style={styles.brandRow}>
//         <div style={styles.shieldDot} />
//         {!collapsed && (
//           <span style={styles.brandText}>ShadowGuard</span>
//         )}
//         <button
//           style={styles.collapseBtn}
//           onClick={() => setCollapsed(c => !c)}
//           title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
//         >
//           <ChevronRight
//             size={12}
//             style={{
//               transform: collapsed ? 'rotate(0deg)' : 'rotate(180deg)',
//               transition: 'transform 0.25s ease',
//               color: 'var(--border2)',
//             }}
//           />
//         </button>
//       </div>

//       <div style={styles.divider} />

//       {/* Nav items */}
//       <nav style={styles.nav}>
//         {MODES.map((mode) => {
//           const Icon = mode.icon
//           const isActive = activeMode === mode.id
//           const isHov = hovered === mode.id
//           return (
//             <button
//               key={mode.id}
//               style={{
//                 ...styles.navItem,
//                 background: isActive ? 'rgba(255,255,255,0.06)' : isHov ? 'rgba(255,255,255,0.03)' : 'transparent',
//                 borderLeft: isActive ? '2px solid var(--text)' : '2px solid transparent',
//                 color: isActive ? 'var(--text)' : isHov ? 'var(--text)' : 'var(--muted)',
//                 justifyContent: collapsed ? 'center' : 'flex-start',
//               }}
//               onClick={() => onModeChange(mode.id)}
//               onMouseEnter={() => setHovered(mode.id)}
//               onMouseLeave={() => setHovered(null)}
//               title={collapsed ? mode.label : undefined}
//             >
//               <div style={{ ...styles.iconWrap, color: isActive ? 'var(--text)' : isHov ? 'var(--text)' : 'var(--muted)' }}>
//                 <Icon size={14} />
//               </div>
//               {!collapsed && (
//                 <div style={styles.labelWrap}>
//                   <span style={{ ...styles.navLabel, color: isActive ? 'var(--text)' : isHov ? 'var(--text)' : 'var(--muted)' }}>
//                     {mode.label}
//                   </span>
//                   <span style={styles.navDesc}>{mode.desc}</span>
//                 </div>
//               )}
//               {isActive && !collapsed && (
//                 <div style={styles.activeDot} />
//               )}
//             </button>
//           )
//         })}
//       </nav>

//       <div style={styles.spacer} />

//       <div style={styles.divider} />
//       <div style={{ padding: '8px' }}>
//         <button
//           onClick={() => onModeChange('settings')}
//           style={{
//             ...styles.navItem,
//             justifyContent: collapsed ? 'center' : 'flex-start',
//             color: isSettingsActive ? 'var(--text)' : 'var(--muted)',
//             borderLeft: isSettingsActive ? '2px solid var(--text)' : '2px solid transparent',
//             background: isSettingsActive
//               ? 'rgba(255,255,255,0.06)'
//               : hovered === '__settings'
//               ? 'rgba(255,255,255,0.03)'
//               : 'transparent',
//           }}
//           onMouseEnter={() => setHovered('__settings')}
//           onMouseLeave={() => setHovered(null)}
//           title="Settings"
//         >
//           <div style={{ ...styles.iconWrap, color: isSettingsActive ? 'var(--text)' : hovered === '__settings' ? 'var(--text)' : 'var(--muted)' }}>
//             <Settings size={14} />
//           </div>
//           {!collapsed && (
//             <span style={{ ...styles.navLabel, color: isSettingsActive ? 'var(--text)' : hovered === '__settings' ? 'var(--text)' : 'var(--muted)' }}>
//               Settings
//             </span>
//           )}
//         </button>
//       </div>
//     </aside>
//   )
// }

// const styles = {
//   sidebar: {
//     background: 'rgba(0,0,0,0.95)',
//     borderRight: '1px solid var(--border)',
//     display: 'flex',
//     flexDirection: 'column',
//     transition: 'width 0.25s ease',
//     flexShrink: 0,
//     overflowX: 'hidden',
//     position: 'sticky',
//     top: '53px',
//     height: 'calc(100vh - 53px)',
//     overflowY: 'auto',
//   },
//   brandRow: {
//     display: 'flex',
//     alignItems: 'center',
//     gap: '8px',
//     padding: '16px 12px 12px',
//     overflow: 'hidden',
//     minHeight: '52px',
//   },
//   shieldDot: {
//     width: '7px',
//     height: '7px',
//     borderRadius: '50%',
//     background: '#ffffff',
//     flexShrink: 0,
//   },
//   brandText: {
//     fontFamily: 'var(--sans)',
//     fontSize: '13px',
//     fontWeight: '700',
//     whiteSpace: 'nowrap',
//     flex: 1,
//     overflow: 'hidden',
//     color: 'var(--text)',
//     letterSpacing: '0.03em',
//   },
//   collapseBtn: {
//     background: 'transparent',
//     border: 'none',
//     cursor: 'pointer',
//     padding: '4px',
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     flexShrink: 0,
//     marginLeft: 'auto',
//     borderRadius: '4px',
//     transition: 'background 0.15s',
//   },
//   divider: {
//     height: '1px',
//     background: 'var(--border)',
//   },
//   nav: {
//     display: 'flex',
//     flexDirection: 'column',
//     gap: '1px',
//     padding: '8px',
//   },
//   navItem: {
//     display: 'flex',
//     alignItems: 'center',
//     gap: '10px',
//     padding: '9px 8px',
//     borderRadius: '6px',
//     cursor: 'pointer',
//     border: 'none',
//     width: '100%',
//     textAlign: 'left',
//     transition: 'all 0.15s ease',
//     overflow: 'hidden',
//     position: 'relative',
//   },
//   iconWrap: {
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     flexShrink: 0,
//     width: '16px',
//     transition: 'color 0.15s',
//   },
//   labelWrap: {
//     display: 'flex',
//     flexDirection: 'column',
//     gap: '1px',
//     flex: 1,
//     minWidth: 0,
//     overflow: 'hidden',
//   },
//   navLabel: {
//     fontFamily: 'var(--mono)',
//     fontSize: '11px',
//     fontWeight: '600',
//     letterSpacing: '0.03em',
//     whiteSpace: 'nowrap',
//     transition: 'color 0.15s',
//   },
//   navDesc: {
//     fontFamily: 'var(--mono)',
//     fontSize: '9px',
//     color: 'var(--border2)',
//     whiteSpace: 'nowrap',
//   },
//   activeDot: {
//     width: '4px',
//     height: '4px',
//     borderRadius: '50%',
//     background: 'var(--safe)',
//     flexShrink: 0,
//     marginLeft: 'auto',
//   },
//   spacer: {
//     flex: 1,
//   },
// }
