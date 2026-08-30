import { Sun, Moon } from 'lucide-react'

export default function ThemeToggle({ theme, onToggle }) {
  const isLight = theme === 'light'

  return (
    <button
      style={styles.btn}
      onClick={onToggle}
      title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      aria-label="Toggle color theme"
    >
      <span style={{ ...styles.iconWrap, transform: isLight ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
        {isLight ? <Sun size={13} /> : <Moon size={13} />}
      </span>
    </button>
  )
}

const styles = {
  btn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '30px',
    height: '30px',
    background: 'var(--bg3)',
    border: '1px solid var(--border2)',
    color: 'var(--text)',
    borderRadius: '6px',
    cursor: 'pointer',
    flexShrink: 0,
  },
  iconWrap: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.3s ease',
  },
}
