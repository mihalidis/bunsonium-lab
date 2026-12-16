'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Project } from '@/lib/projects'
import styles from './ProjectStrip.module.css'

const SPEED = 28 // px per second
const RESUME_DELAY = 2500 // ms the drift waits after the visitor scrolls, swipes or uses the arrows
const DRAG_THRESHOLD = 6 // px of mouse movement before a press counts as a drag instead of a click

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const subscribeReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const getReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches

/**
 * One horizontal strip of project cards that drifts slowly and loops forever.
 * It is a native scroll container, so touch swipe, trackpad and keyboard focus work
 * without a carousel library. The cards are rendered twice; when the first copy has
 * scrolled out, the position jumps back by one copy's width, which looks identical.
 */
export default function ProjectStrip({ projects }: { projects: Project[] }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(true)
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false)
  const drifting = playing && !reducedMotion

  // Why the drift is currently held; read every frame, so it lives in a ref rather than state.
  const hold = useRef({ dragging: false, until: 0 })
  const drag = useRef<{ startX: number; startLeft: number; active: boolean } | null>(null)

  const loopLength = () => {
    const track = trackRef.current
    const first = track?.querySelector<HTMLElement>('[data-copy="0"]')
    const repeat = track?.querySelector<HTMLElement>('[data-copy="1"]')
    return first && repeat ? repeat.offsetLeft - first.offsetLeft : 0
  }

  // Drift
  useEffect(() => {
    const track = trackRef.current
    if (!track || !drifting) return

    let frame = 0
    let last = 0
    let position = track.scrollLeft
    let wasHeld = true

    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 64) / 1000 : 0
      last = now
      const h = hold.current
      // Hover and keyboard focus are read from the DOM each frame. A card clicked with the mouse
      // keeps focus, so tracking focus events would leave the strip paused; :focus-visible does not match that.
      const held =
        h.dragging ||
        now < h.until ||
        track.matches(':hover') ||
        track.querySelector(':focus-visible') !== null
      if (!held) {
        // The visitor may have scrolled while we were held, so pick up from where they left it.
        if (wasHeld) position = track.scrollLeft
        const loop = loopLength()
        position += SPEED * dt
        if (loop > 0 && position >= loop) position -= loop
        track.scrollLeft = position
      }
      wasHeld = held
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [drifting])

  // After a manual scroll comes to rest in the second copy, jump back to the same spot in the first.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let timer: ReturnType<typeof setTimeout>
    const onScroll = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        const loop = loopLength()
        if (loop > 0 && track.scrollLeft >= loop) track.scrollLeft -= loop
      }, 140)
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(timer)
      track.removeEventListener('scroll', onScroll)
    }
  }, [])

  const pauseBriefly = () => {
    hold.current.until = performance.now() + RESUME_DELAY
  }

  const step = (direction: 1 | -1) => {
    const track = trackRef.current
    const card = track?.querySelector<HTMLElement>('[data-copy="0"]')
    if (!track || !card) return
    const distance = card.offsetWidth + parseFloat(getComputedStyle(track).columnGap || '0')
    // Going back from the very start: move to the same spot in the second copy first.
    if (direction === -1 && track.scrollLeft < distance) track.scrollLeft += loopLength()
    pauseBriefly()
    track.scrollBy({ left: direction * distance, behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  // Mouse drag. Touch and trackpad already scroll the strip natively.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { startX: e.clientX, startLeft: e.currentTarget.scrollLeft, active: false }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.startX
    if (!d.active) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return
      d.active = true
      hold.current.dragging = true
      // Capturing the pointer also keeps the release from clicking the card underneath.
      e.currentTarget.setPointerCapture(e.pointerId)
      e.currentTarget.classList.add(styles.dragging)
    }
    e.currentTarget.scrollLeft = d.startLeft - dx
  }

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current?.active) {
      e.currentTarget.classList.remove(styles.dragging)
      hold.current.dragging = false
      pauseBriefly()
    }
    drag.current = null
  }

  return (
    <div className={styles.strip}>
      <div className={styles.controls}>
        <h2 className={styles.count}>
          Projects <span className={styles.countNum}>· {projects.length}</span>
        </h2>

        {!reducedMotion && (
          <button
            type="button"
            className={styles.ctrl}
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause the project strip' : 'Play the project strip'}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
        )}
        <button type="button" className={styles.ctrl} onClick={() => step(-1)} aria-label="Previous project">
          <ArrowIcon direction="left" />
        </button>
        <button type="button" className={styles.ctrl} onClick={() => step(1)} aria-label="Next project">
          <ArrowIcon direction="right" />
        </button>
      </div>

      <div
        ref={trackRef}
        className={styles.track}
        role="group"
        aria-label="Projects"
        onWheel={(e) => { if (e.deltaX !== 0) pauseBriefly() }}
        onTouchStart={pauseBriefly}
        onTouchMove={pauseBriefly}
        onTouchEnd={pauseBriefly}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {[0, 1].map((copy) =>
          projects.map((project) => (
            <Link
              key={`${copy}-${project.slug}`}
              href={`/${project.slug}`}
              className={styles.projectCard}
              style={{ '--accent': project.accent } as React.CSSProperties}
              data-copy={copy}
              draggable={false}
              // The second copy only exists to make the loop seamless.
              aria-hidden={copy === 1 ? true : undefined}
              tabIndex={copy === 1 ? -1 : undefined}
            >
              <div className={styles.cardTop}>
                <span className={styles.cardIcon}>{project.icon}</span>
                <div className={styles.cardTopRight}>
                  {project.status && (
                    <span className={`${styles.statusBadge} ${styles[`status_${project.status.replace(' ', '_')}`]}`}>
                      {project.status}
                    </span>
                  )}
                  <span className={styles.cardTag}>{project.tag}</span>
                </div>
              </div>
              <h3 className={styles.cardTitle}>{project.title}</h3>
              <p className={styles.cardDesc}>{project.desc}</p>
              <div className={styles.cardFooter}>
                <div className={styles.cardTechs}>
                  {project.techs.map((tech) => (
                    <span key={tech} className={styles.techBadge}>{tech}</span>
                  ))}
                </div>
                <span className={styles.cardArrow}>→</span>
              </div>
            </Link>
          )),
        )}
      </div>
    </div>
  )
}

function ArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {direction === 'left' ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 18l6-6-6-6" />}
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z" />
    </svg>
  )
}
