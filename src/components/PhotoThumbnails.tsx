import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { REDUCED_MOTION_TRANSITION, SPRING_DEFAULT, SPRING_FADE } from '../lib/motionTokens'

/**
 * A horizontally scrolling row of small photo thumbnails (v2.7, explicit
 * request — the photo previews come back after Round 4 had replaced them
 * with count badges).
 *
 * Two modes, matching the two places it appears:
 * - `onRemove` (Mahlzeit hinzufügen): the thumbnail itself does nothing when
 *   tapped ("unklickbar"), only its small × removes that one photo.
 * - `onOpen` (Mahlzeit-Editor): tapping a thumbnail opens PhotoViewer on it.
 *
 * `data-no-swipe` keeps the editor's own swipe-right-to-go-back recogniser
 * (useSwipeBack) from claiming a sideways scroll of this row.
 */
export function PhotoThumbnailStrip({
  photos,
  onRemove,
  onOpen,
  className = '',
}: {
  photos: string[]
  onRemove?: (index: number) => void
  onOpen?: (index: number) => void
  className?: string
}) {
  if (photos.length === 0) return null
  return (
    <div data-no-swipe className={`flex min-w-0 gap-2 overflow-x-auto pr-1 pt-1.5 ${className}`} style={{ scrollbarWidth: 'none' }}>
      {photos.map((src, i) => {
        const image = <img src={src} alt="" className="h-full w-full rounded-xl object-cover" draggable={false} />
        return (
          <div key={i} className="relative h-11 w-11 shrink-0">
            {onOpen ? (
              <button
                type="button"
                onClick={() => onOpen(i)}
                aria-label={`Foto ${i + 1} von ${photos.length} ansehen`}
                className="block h-full w-full rounded-xl ring-1 ring-line transition active:scale-95"
              >
                {image}
              </button>
            ) : (
              <div className="h-full w-full rounded-xl ring-1 ring-line">{image}</div>
            )}
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(i)}
                aria-label={`Foto ${i + 1} entfernen`}
                // A 20px dot inside a 28px hit area — the dot alone would be
                // too small a target.
                className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-bg ring-2 ring-surface">
                  <CloseIcon className="h-3 w-3" />
                </span>
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}

/**
 * Full-screen photo overview, opened from a thumbnail in the editor (v2.7,
 * explicit request): swipe left/right between the meal's photos, close with
 * the ×. Deliberately view-only — no zoom, no delete.
 *
 * The pager is a native horizontal scroll-snap container rather than a
 * hand-rolled drag: momentum, rubber-banding at the ends and the snap
 * itself then come from the platform and feel exactly like the system photo
 * viewer, with nothing here to tune. Portaled above every sheet (z-[70]).
 */
export function PhotoViewer({ photos, startIndex, onClose }: { photos: string[]; startIndex: number; onClose: () => void }) {
  const [open, setOpen] = useState(true)
  const [index, setIndex] = useState(startIndex)
  const pagerRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion()

  // Jump to the tapped photo before the first paint of the pager.
  useEffect(() => {
    const pager = pagerRef.current
    if (pager) pager.scrollLeft = startIndex * pager.clientWidth
  }, [startIndex])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function handleScroll() {
    const pager = pagerRef.current
    if (!pager || pager.clientWidth === 0) return
    setIndex(Math.round(pager.scrollLeft / pager.clientWidth))
  }

  return createPortal(
    <AnimatePresence onExitComplete={onClose}>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Fotoübersicht"
          className="fixed inset-0 z-[70] flex flex-col bg-black/90 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={prefersReducedMotion ? REDUCED_MOTION_TRANSITION : SPRING_FADE}
          // Keeps the sheet underneath (a React ancestor of this portal) from
          // reading these touches as its own drag or swipe-back.
          onPointerDown={(e) => e.stopPropagation()}
          onPointerMove={(e) => e.stopPropagation()}
        >
          <div className="flex shrink-0 items-center justify-between px-4 pb-2 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
            <span className="text-sm font-medium tabular-nums text-white/80">
              {photos.length > 1 ? `${index + 1} / ${photos.length}` : ''}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Schließen"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white active:scale-95"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
          <motion.div
            ref={pagerRef}
            onScroll={handleScroll}
            className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
            style={{ scrollbarWidth: 'none' }}
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.94 }}
            transition={prefersReducedMotion ? REDUCED_MOTION_TRANSITION : SPRING_DEFAULT}
          >
            {photos.map((src, i) => (
              <div key={i} className="flex h-full w-full shrink-0 snap-center items-center justify-center p-4">
                <img src={src} alt={`Foto ${i + 1}`} className="max-h-full max-w-full rounded-2xl object-contain" draggable={false} />
              </div>
            ))}
          </motion.div>
          {photos.length > 1 && (
            <div className="flex shrink-0 justify-center gap-1.5 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3" aria-hidden="true">
              {photos.map((_, i) => (
                <span key={i} className={`h-1.5 w-1.5 rounded-full transition-colors ${i === index ? 'bg-white' : 'bg-white/35'}`} />
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

function CloseIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} className={className}>
      <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}
