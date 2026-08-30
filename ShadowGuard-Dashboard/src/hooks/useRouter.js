import { useState, useEffect, useCallback } from 'react'

// Minimal client-side router built on the History API.
// No external dependency (react-router etc.) required — keeps the
// project's install footprint exactly as it was.
export function useRouter() {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = useCallback((to, { replace = false } = {}) => {
    if (to !== window.location.pathname) {
      if (replace) window.history.replaceState({}, '', to)
      else window.history.pushState({}, '', to)
    }
    setPath(to)
  }, [])

  return { path, navigate }
}
