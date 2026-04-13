import { useEffect, useState } from 'react'

export default function useIsCompact(breakpoint = 980) {
  const getMatch = () => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
    return window.matchMedia(`(max-width: ${breakpoint}px)`).matches
  }

  const [isCompact, setIsCompact] = useState(getMatch)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const media = window.matchMedia(`(max-width: ${breakpoint}px)`)
    const onChange = (event) => setIsCompact(event.matches)
    setIsCompact(media.matches)
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    }
    media.addListener(onChange)
    return () => media.removeListener(onChange)
  }, [breakpoint])

  return isCompact
}
