import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { REDUCED_MOTION_TRANSITION, SPRING_SNAPPY } from '../lib/motionTokens'
import { ActionButton } from './ActionButton'

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

/** Downscales large photos client-side so IndexedDB storage / API payloads stay small. */
async function downscaleImage(dataUrl: string, maxDim = 1024): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
      // Re-encoded even when no scaling is needed. Returning the original
      // untouched meant a 900x900 PNG screenshot went into storage at its full
      // few megabytes: Firestore rejects any document over 1 MiB, that
      // rejection is swallowed by the fire-and-forget push, and the oversized
      // meal then sits in every later reconcile batch and takes the whole sync
      // down with it. Dimensions alone say nothing about weight; the JPEG pass
      // is what bounds it.
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(dataUrl)
        return
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const encoded = canvas.toDataURL('image/jpeg', 0.85)
      // Keep whichever is actually smaller — for an already-small JPEG the
      // re-encode can come out slightly larger.
      resolve(encoded.length < dataUrl.length ? encoded : dataUrl)
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}

/** How many photos one meal can carry — generous for "a dish plus its packaging label", not meant as a real gallery. */
export const MAX_MEAL_PHOTOS = 5

/**
 * The one camera action (v2.7): a single round button that opens a small
 * popover menu right at the button — "Foto aufnehmen" (camera) or "Aus
 * Galerie" (system picker). Replaces the separate camera and library
 * buttons, which both showed the same photo count as a badge (explicit
 * request: one button, the choice behind it; no count badges at all — the
 * thumbnails beside the buttons show what's attached).
 *
 * The popover is portaled and fixed-positioned from the button's own rect
 * rather than absolutely positioned inside the row: the row lives at the
 * bottom of a scroll container, which would clip anything rising above it.
 * It grows out of the button (transform-origin at its bottom-left), the way
 * a menu should emerge from its trigger.
 *
 * Always adds rather than replaces: with multiple photos per meal, removing
 * a specific one is the thumbnail's own × (see PhotoThumbnailStrip).
 */
export function PhotoMenuButton({
  count,
  onAdd,
}: {
  /** How many photos this meal already has — drives the "active" look and the at-limit disabled state. */
  count: number
  onAdd: (dataUrl: string) => void
}) {
  const cameraRef = useRef<HTMLInputElement>(null)
  const libraryRef = useRef<HTMLInputElement>(null)
  const anchorRef = useRef<HTMLSpanElement>(null)
  const [menuAt, setMenuAt] = useState<{ left: number; bottom: number } | null>(null)
  const prefersReducedMotion = useReducedMotion()
  const atLimit = count >= MAX_MEAL_PHOTOS

  async function handleFile(input: HTMLInputElement) {
    const file = input.files?.[0]
    // Reset first, and unconditionally: the input keeps its value, so picking
    // the same file again is not a change and fires no event at all.
    input.value = ''
    if (!file) return
    const raw = await readAsDataUrl(file)
    const scaled = await downscaleImage(raw)
    onAdd(scaled)
  }

  function openMenu() {
    const rect = anchorRef.current?.getBoundingClientRect()
    if (!rect) return
    setMenuAt({ left: rect.left, bottom: window.innerHeight - rect.top + 8 })
  }

  function pick(ref: React.RefObject<HTMLInputElement | null>) {
    setMenuAt(null)
    ref.current?.click()
  }

  return (
    <>
      <span ref={anchorRef} className="shrink-0">
        <ActionButton
          label={atLimit ? `Maximal ${MAX_MEAL_PHOTOS} Fotos` : 'Foto hinzufügen'}
          active={count > 0}
          disabled={atLimit}
          onClick={openMenu}
        >
          <CameraIcon />
        </ActionButton>
      </span>
      {createPortal(
        <AnimatePresence>
          {menuAt && (
            <div className="fixed inset-0 z-[60]" onClick={() => setMenuAt(null)}>
              <motion.div
                role="menu"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={prefersReducedMotion ? REDUCED_MOTION_TRANSITION : SPRING_SNAPPY}
                style={{ left: menuAt.left, bottom: menuAt.bottom, transformOrigin: 'bottom left' }}
                className="glass absolute flex min-w-[12rem] flex-col overflow-hidden rounded-2xl p-1 shadow-lg shadow-black/15"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => pick(cameraRef)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink active:bg-bg"
                >
                  <CameraIcon />
                  Foto aufnehmen
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => pick(libraryRef)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink active:bg-bg"
                >
                  <LibraryIcon />
                  Aus Galerie
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body,
      )}
      {/* `capture` is what separates the two: with it the camera opens
          directly, without it the system photo picker does. */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => void handleFile(e.target)}
      />
      <input ref={libraryRef} type="file" accept="image/*" className="hidden" onChange={(e) => void handleFile(e.target)} />
    </>
  )
}

function LibraryIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <circle cx="8.5" cy="10" r="1.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m4 17 4.5-4.5a2 2 0 0 1 2.8 0L15 16m0 0 2-2a2 2 0 0 1 2.8 0L21 15.5" />
    </svg>
  )
}

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
      <path d="M4 8a2 2 0 0 1 2-2h1.5l1-1.5h7l1 1.5H18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  )
}
