import { useState } from 'react'
import { Sheet } from './Sheet'
import { ChevronIcon } from './ChevronIcon'
import { SickDaySheet } from './SickDaySheet'
import { mostRecentEpisode, useIllnessEpisodes, useSickDaysInRange } from '../lib/illness'
import { useLatestSusceptibilityRun } from '../lib/susceptibility'
import { toLocalDateKey } from '../lib/db'
import { FULL_MONTH_LABELS, startOfWeek } from '../lib/stats'
import { useSwipeBack } from '../hooks/useSwipeBack'

const WEEKDAY_LABELS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

/**
 * Detail view opened by tapping SusceptibilityCard — an info text on how the
 * score is composed (explicit request), the current run's own preventive
 * tips, and a month calendar of past sick days. The score itself is never
 * recomputed from here (see refreshSusceptibilityIfStale's own once-a-week
 * gate).
 *
 * v2.7: the old "Letzte Krankheiten" list became a calendar (explicit
 * request) — sick days are marked, and tapping one opens that day's own
 * entry (SickDaySheet: Art, Verlauf, Notiz) stacked on top of this sheet.
 * Also took over the reasoning paragraph and the "kein API-Key" line from
 * the Statistik card, which now only shows the score + three numbers.
 */
export function SusceptibilitySheet({ onClose }: { onClose: () => void }) {
  const run = useLatestSusceptibilityRun()
  const episodes = useIllnessEpisodes()
  const recent = episodes ? mostRecentEpisode(episodes) : null

  return (
    <Sheet onClose={onClose} sheetClassName="glass flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl">
      <div className="flex min-h-0 flex-col gap-5 overflow-y-auto p-5 pt-7">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Anfälligkeits-Score</h2>
          <p className="text-xs text-ink-soft">Eine grobe, illustrative Einschätzung — kein medizinischer Test.</p>
        </div>

        {run == null && (
          <p className="rounded-2xl bg-bg p-4 text-xs leading-relaxed text-ink-soft">
            Der Score wird berechnet, sobald ein API-Key hinterlegt ist — läuft danach automatisch einmal pro Woche im
            Hintergrund mit.
          </p>
        )}
        {run != null && (
          <div className="glass-subtle glass-subtle-themed flex items-center gap-4 rounded-2xl p-4">
            <div className="hero-num text-3xl text-ink">{run.score}</div>
            <p className="text-xs leading-relaxed text-ink-soft">{run.reasoning}</p>
          </div>
        )}

        <div>
          <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">Wie setzt sich der Score zusammen?</h3>
          <p className="text-xs leading-relaxed text-ink-soft">
            Der Score kombiniert die aktuelle Jahreszeit und, falls verfügbar, die aktuelle Außentemperatur an deinem
            Standort mit deiner Mikronährstoff-Versorgung der letzten Wochen sowie deiner eigenen Krankheitshistorie.
            Der Zusammenhang zwischen einzelnen Nährstoffen und alltäglichen Infekten ist wissenschaftlich eher
            uneinheitlich belegt — der Score ist deshalb bewusst als grobe Heuristik zu verstehen, nicht als
            verlässliche Vorhersage. Er aktualisiert sich höchstens einmal pro Woche, da sich seine Grundlagen nicht
            von Tag zu Tag ändern — und ist deshalb auch unabhängig vom oben auf der Statistik-Seite gewählten
            Zeitraum.
          </p>
          {run != null && (
            <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <ContextRow label="Jahreszeit" value={run.context.season} />
              <ContextRow
                label="Temperatur"
                value={run.context.weatherAvailable ? `${Math.round(run.context.temperatureC!)}°C` : 'nicht verfügbar'}
              />
              <ContextRow label="Krankheiten (90 Tage)" value={String(run.context.recentIllnessCount90d)} />
              <ContextRow label="Mikronährstoffe" value={run.context.micronutrientSummary} wide />
            </dl>
          )}
        </div>

        {run != null && run.tips.length > 0 && (
          <div>
            <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">Vorsorglich verbessern</h3>
            <ul className="flex flex-col gap-1.5">
              {run.tips.map((tip, i) => (
                <li key={i} className="flex gap-2 text-xs leading-relaxed text-ink-soft">
                  <span className="text-ink-faint">·</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        )}

        <IllnessCalendar initialMonthKey={recent ? recent.endDate : null} />
      </div>
    </Sheet>
  )
}

function ContextRow({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? 'col-span-2' : undefined}>
      <dt className="text-[10px] uppercase tracking-wide text-ink-faint">{label}</dt>
      <dd className="text-ink-soft">{value}</dd>
    </div>
  )
}

function buildCalendarGrid(year: number, month: number): Date[] {
  const start = startOfWeek(new Date(year, month - 1, 1))
  const days: Date[] = []
  const cur = new Date(start)
  for (let i = 0; i < 42; i++) {
    days.push(new Date(cur))
    cur.setDate(cur.getDate() + 1)
  }
  return days
}

/**
 * Month calendar with sick days marked as a filled warning-tinted circle —
 * the same "a sick day is the date itself, colored" idea DayPickerModal uses
 * for its red digits, made bolder here because sick days are the ONLY thing
 * this calendar shows. Only marked days are buttons: an unmarked day has no
 * entry to open. Opens on the month of the most recent illness (falls back
 * to the current month), so the first look isn't an empty grid when the last
 * illness was a while ago.
 */
function IllnessCalendar({ initialMonthKey }: { initialMonthKey: string | null }) {
  const today = new Date()
  const todayKey = toLocalDateKey(today)
  // null = "follow initialMonthKey" — episodes load asynchronously, so the
  // starting month can only be known once they resolve; the first manual
  // shift pins an explicit month from then on.
  const [view, setView] = useState<{ year: number; month: number } | null>(null)
  const [openDateKey, setOpenDateKey] = useState<string | null>(null)

  const fallbackKey = initialMonthKey ?? todayKey
  const viewYear = view?.year ?? Number(fallbackKey.slice(0, 4))
  const viewMonth = view?.month ?? Number(fallbackKey.slice(5, 7))

  const monthStartKey = `${viewYear}-${String(viewMonth).padStart(2, '0')}-01`
  const monthEndKey = toLocalDateKey(new Date(viewYear, viewMonth, 0))
  const sickDays = useSickDaysInRange(monthStartKey, monthEndKey) ?? new Set<string>()

  function shiftMonth(delta: number) {
    const d = new Date(viewYear, viewMonth - 1 + delta, 1)
    setView({ year: d.getFullYear(), month: d.getMonth() + 1 })
  }
  const swipeMonth = useSwipeBack(
    () => shiftMonth(-1),
    () => shiftMonth(1),
  )

  const grid = buildCalendarGrid(viewYear, viewMonth)

  return (
    <div>
      <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">Kranktage</h3>
      <div className="rounded-2xl bg-bg p-3" {...swipeMonth}>
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Vorheriger Monat"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-line"
          >
            <ChevronIcon direction="left" className="h-3.5 w-3.5" />
          </button>
          <span className="text-sm font-medium text-ink">
            {FULL_MONTH_LABELS[viewMonth - 1]} {viewYear}
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Nächster Monat"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-line"
          >
            <ChevronIcon direction="right" className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-ink-faint">
          {WEEKDAY_LABELS.map((w) => (
            <div key={w} className="py-1">
              {w}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {grid.map((date) => {
            const key = toLocalDateKey(date)
            const inMonth = date.getMonth() + 1 === viewMonth
            const isToday = key === todayKey
            const isSick = inMonth && sickDays.has(key)
            const base = 'flex h-9 w-full items-center justify-center rounded-full text-sm tabular-nums'
            if (isSick) {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setOpenDateKey(key)}
                  aria-label={`Kranktag ${date.getDate()}. ${FULL_MONTH_LABELS[viewMonth - 1]} öffnen`}
                  className={`${base} font-semibold active:scale-95`}
                  style={{
                    color: 'var(--color-warning)',
                    backgroundColor: 'color-mix(in srgb, var(--color-warning) 16%, transparent)',
                  }}
                >
                  {date.getDate()}
                </button>
              )
            }
            return (
              <div
                key={key}
                className={`${base} ${inMonth ? 'text-ink' : 'text-ink-faint/60'} ${isToday ? 'ring-1 ring-inset ring-accent' : ''}`}
              >
                {date.getDate()}
              </div>
            )
          })}
        </div>
      </div>
      <p className="mt-1.5 text-[11px] text-ink-faint">Markierten Tag antippen, um den Eintrag zu öffnen.</p>
      {openDateKey && <SickDaySheet dateKey={openDateKey} onClose={() => setOpenDateKey(null)} />}
    </div>
  )
}
