import { useCallback, useEffect, useRef, useState } from 'react'

export function useBackgroundMusic() {
  const audioRef = useRef(null)
  const enabled = useRef(false)
  const leaving = useRef(false)
  const [playing, setPlaying] = useState(false)

  const syncPlayback = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!enabled.current || leaving.current || document.visibilityState !== 'visible') {
      audio.pause()
      return
    }
    audio.play().catch(error => {
      if (error.name !== 'AbortError') setPlaying(false)
    })
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    function handlePageHide() {
      leaving.current = true
      syncPlayback()
    }
    function handlePageShow() {
      leaving.current = false
      syncPlayback()
    }
    document.addEventListener('visibilitychange', syncPlayback)
    window.addEventListener('pagehide', handlePageHide)
    window.addEventListener('pageshow', handlePageShow)
    return () => {
      document.removeEventListener('visibilitychange', syncPlayback)
      window.removeEventListener('pagehide', handlePageHide)
      window.removeEventListener('pageshow', handlePageShow)
      audio.pause()
    }
  }, [syncPlayback])

  function start() {
    enabled.current = true
    syncPlayback()
  }

  function toggle() {
    enabled.current = !enabled.current || audioRef.current.paused
    syncPlayback()
  }

  return {
    start,
    player: (
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}background-music-kate.mp3`}
        preload="none"
        loop
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setPlaying(false)}
      />
    ),
    control: (
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Pause background music' : 'Play background music'}
        className="music-control fixed z-40 grid size-10 cursor-pointer place-items-center rounded-full bg-ink text-paper shadow-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-ink"
      >
        <span aria-hidden="true" className="text-xl leading-none">{playing ? 'Ⅱ' : '♫'}</span>
      </button>
    ),
  }
}
