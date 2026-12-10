import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { REDUCED_MOTION_TRANSITION, SPRING_SNAPPY } from '../lib/motionTokens'
import {
  db,
  mealPhotos,
  MEAL_TYPE_LABELS,
  MEAL_TYPE_ORDER,
  newMealId,
  type Ingredient,
  type Meal,
  type MealType,
  type Micronutrients,
  type Nutrition,
  type Recipe,
} from '../lib/db'
import { saveMeal } from '../hooks/useMeals'
import { useAllRecipes } from '../hooks/useRecipes'
import { useMealSuggestions } from '../hooks/useMeals'
import type { MealSuggestion } from '../lib/mealSuggestions'
import { estimateNutrition, cleanUpDictation, GeminiError } from '../lib/gemini'
import { getApiKey } from '../lib/settings'
import { isSpeechRecognitionSupported } from '../lib/speech'
import { describeSaveError } from '../lib/errors'
import { findUnconfirmedSupplementMatches, type SupplementMatch } from '../lib/supplementTextMatch'
import { mealTypeToSupplementTimeOfDay } from '../lib/mealTypeGuess'
import { addMySupplement, toggleSupplementCheck } from '../hooks/useSupplements'
import { lookupFoodByBarcode } from '../lib/foodDatabase'
import { DictationButton } from './DictationButton'
import { DictationWaveform } from './DictationWaveform'
import { MAX_MEAL_PHOTOS, PhotoMenuButton } from './PhotoInput'
import { PhotoThumbnailStrip, PhotoViewer } from './PhotoThumbnails'
import { ActionButton } from './ActionButton'
import { NutritionFields } from './NutritionFields'
import { NumberField } from './NumberField'
import { AutoGrowTextarea } from './AutoGrowTextarea'
import { ChevronIcon } from './ChevronIcon'
import { StaggeredList } from './StaggeredList'
import { BouncingDots } from './BouncingDots'
import { MacroBadge } from './MacroBadge'
import { Link } from 'react-router-dom'
import { Sheet } from './Sheet'
import { useSheetClose } from '../hooks/useSheetClose'
import { useSheetExpand } from '../hooks/useSheetExpand'
import { Collapse } from './Collapse'
import { useSwipeBack } from '../hooks/useSwipeBack'
import { useIngredientScaling } from '../hooks/useIngredientScaling'
import { useDraftAutosave, useRestoredDraft } from '../hooks/useFormDraft'
import { draftKey } from '../lib/drafts'
import { DraftRestoredBanner } from './DraftRestoredBanner'
import { InfoButton } from './InfoButton'

const EMPTY_NUTRITION: Nutrition = { kcal: 0, protein: 0, carbs: 0, fat: 0 }

/** BarcodeScanner's own component type, without a runtime import — the module (and @zxing with it) is loaded on demand, see openBarcodeScanner below. */
type BarcodeScannerType = typeof import('./BarcodeScanner').BarcodeScanner

type Step = 'input' | 'review'

function round1(value: number): number {
  return Math.round(value * 10) / 10
}

/** Everything in this form worth carrying across an accidental close. */
interface MealDraft {
  step: Step
  hasResult: boolean
  mealDate: string
  description: string
  photos: string[]
  mealType: MealType
  title: string
  nutrition: Nutrition
  ingredients: Ingredient[] | undefined
  micronutrients: Micronutrients | undefined
  note: string | undefined
  manuallyEdited: boolean
}

/** Structural equality is enough here — every field is a plain JSON value, in a fixed key order. */
function isSameDraft(a: MealDraft, b: MealDraft): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

/** Fallback when the snapshot won't fit in storage: photos are by far the largest field, and the ones the user can re-pick in a tap. */
function stripPhotos(draft: MealDraft): MealDraft {
  return { ...draft, photos: [] }
}

/**
 * What the Plus button's nested "Mahlzeit hinzufügen" sheet hands back to the
 * editor it was opened from (v2.7): one more food for THIS meal, from any of
 * that sheet's sources — never saved as a meal of its own.
 */
export interface AppendedFood {
  title: string
  description: string
  photos: string[]
  nutrition: Nutrition
  ingredients: Ingredient[] | undefined
  micronutrients: Micronutrients | undefined
}

/** A food without its own breakdown, as a single ingredient row — so it can sit in the Zutaten list next to the others and keep the totals summing up. */
function asSingleIngredient(name: string, nutrition: Nutrition): Ingredient {
  return { name, amount: 1, unit: 'Portion', ...nutrition }
}

/** Both are meal-level estimates of the same nutrients, so combining two foods adds them; one side unknown keeps the other rather than inventing zeros. */
function addMicronutrients(a: Micronutrients | undefined, b: Micronutrients | undefined): Micronutrients | undefined {
  if (!a) return b
  if (!b) return a
  const sum = { ...a }
  for (const key of Object.keys(b) as (keyof Micronutrients)[]) sum[key] = round1((a[key] ?? 0) + (b[key] ?? 0))
  return sum
}

function sumIngredients(ingredients: Ingredient[]): Nutrition {
  return ingredients.reduce(
    (acc, i) => ({
      kcal: round1(acc.kcal + i.kcal),
      protein: round1(acc.protein + i.protein),
      carbs: round1(acc.carbs + i.carbs),
      fat: round1(acc.fat + i.fat),
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  )
}

export function MealEditor({
  date,
  initial,
  defaultMealType,
  onAppend,
  onClose,
}: {
  date: string
  initial?: Meal
  defaultMealType?: MealType
  /** Append mode (the editor's Plus button): the first result is handed back here and the sheet closes, instead of going on to review and save. */
  onAppend?: (food: AppendedFood) => void
  onClose: () => void
}) {

  return (
    <Sheet
      onClose={onClose}
      sheetClassName="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-surface sm:rounded-3xl"
      closeOnBackdropClick={false}
      // Opens showing only the input row; pulling up grows the sheet, and the
      // recipe/photo/barcode row and the suggestions come into view above the
      // field, which stays put at the bottom throughout. This is a height
      // change rather than one of Sheet's translate detents on purpose: a
      // detent reveals the sheet's TOP strip, and the thing that has to stay
      // on screen here sits at its bottom.
      collapsible
      // Editing an existing meal opens straight onto the review step, which
      // has no docked field to peek at in the first place — collapsing to
      // peek on mount and then immediately re-expanding would work too, but
      // risks a one-frame flash of the wrong height.
      startExpanded={Boolean(initial)}
    >
      <MealEditorContent
        date={date}
        initial={initial}
        defaultMealType={defaultMealType}
        onAppend={onAppend}
      />
    </Sheet>
  )
}

/** Disables backdrop-click (unlike the read-only MealDetail/pickers): this form holds real
  * typed input, so an accidental outside tap shouldn't be able to discard it. Drag-to-dismiss
  * stays on — it only ever fires from a deliberate pull on the dedicated handle, never from a
  * stray touch, so it doesn't carry that same accidental-loss risk. */
function MealEditorContent({
  date,
  initial,
  defaultMealType,
  onAppend,
}: {
  date: string
  initial?: Meal
  defaultMealType?: MealType
  onAppend?: (food: AppendedFood) => void
}) {
  const requestClose = useSheetClose()
  const expandSheet = useSheetExpand()
  const prefersReducedMotion = useReducedMotion()

  // The form's whole restorable state in one object, so the baseline (what the
  // sheet opened with) and the current values can be compared wholesale to
  // decide whether there's anything worth rescuing. Comparing against the
  // baseline rather than against "empty" is what makes this work for editing an
  // existing meal too: reopening one and changing nothing leaves no draft.
  const baseline: MealDraft = {
    step: initial ? 'review' : 'input',
    hasResult: Boolean(initial),
    mealDate: initial?.date ?? date,
    description: initial?.description ?? '',
    photos: initial ? mealPhotos(initial) : [],
    mealType: initial?.mealType ?? defaultMealType ?? 'lunch',
    title: initial?.title ?? '',
    nutrition: initial?.nutrition ?? EMPTY_NUTRITION,
    ingredients: initial?.ingredients,
    micronutrients: initial?.micronutrients,
    note: initial?.note,
    manuallyEdited: initial?.manuallyEdited ?? false,
  }

  // Append mode keeps its own draft slot, so a half-typed addition never
  // resurfaces as a new meal's draft (or vice versa).
  const draftId = draftKey('meal', initial?.id ?? (onAppend ? 'append' : undefined))
  const restored = useRestoredDraft<MealDraft>(draftId)
  const [restoredNotice, setRestoredNotice] = useState(Boolean(restored))

  const [step, setStep] = useState<Step>(restored?.step ?? baseline.step)
  const [hasResult, setHasResult] = useState(restored?.hasResult ?? baseline.hasResult)
  const [mealDate, setMealDate] = useState(restored?.mealDate ?? baseline.mealDate)
  const [description, setDescription] = useState(restored?.description ?? baseline.description)
  const [photos, setPhotos] = useState<string[]>(restored ? restored.photos : baseline.photos)
  const [mealType, setMealType] = useState<MealType>(restored?.mealType ?? baseline.mealType)
  const [title, setTitle] = useState(restored?.title ?? baseline.title)
  const [nutrition, setNutrition] = useState<Nutrition>(restored?.nutrition ?? baseline.nutrition)
  const [ingredients, setIngredients] = useState<Ingredient[] | undefined>(
    restored ? restored.ingredients : baseline.ingredients,
  )
  // Estimated once per AI pass, at meal level (see MICRONUTRIENT_SCHEMA in
  // lib/gemini.ts) — never rescaled when an ingredient amount is nudged
  // afterward, the same tradeoff db.ts already documents for `ingredients`
  // itself: it reflects the estimate at the time it ran, not necessarily in
  // sync with later manual tweaks. Not worth solving here — there is no
  // per-ingredient micronutrient breakdown to rescale from, and these only
  // ever feed a recency-weighted band, not an exact daily number.
  const [micronutrients, setMicronutrients] = useState<Micronutrients | undefined>(
    restored ? restored.micronutrients : baseline.micronutrients,
  )
  // Indeterminate on purpose (v2.7, explicit request): a single
  // generateContent call has no partial-progress signal, and the simulated
  // percentage this used to show stalled at ~92% or read 90% while the
  // result was already in. `.progress-indeterminate` (index.css) just runs
  // until the real response lands.
  const [estimating, setEstimating] = useState(false)
  // The collapsed pane is exactly as tall as the docked input row, measured
  // rather than hard-coded: the row grows when the description wraps, and a
  // fixed height clipped the top of the field off as soon as it did.
  const inputRowRef = useRef<HTMLDivElement>(null)
  // Everything the sheet shows above the carousel — its header, and the
  // restored-draft banner when there is one — counts toward both the peek
  // and the open height. Measured rather than hard-coded, so a banner
  // appearing doesn't silently push the field out of the peek.
  const headerRef = useRef<HTMLDivElement>(null)
  const bannerRef = useRef<HTMLDivElement>(null)
  const carouselRef = useRef<HTMLDivElement>(null)
  const [cleaningUp, setCleaningUp] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [note, setNote] = useState<string | undefined>(restored ? restored.note : baseline.note)
  const [manuallyEdited, setManuallyEdited] = useState(restored?.manuallyEdited ?? baseline.manuallyEdited)
  const [pickingRecipe, setPickingRecipe] = useState(false)
  const [ingredientsOpen, setIngredientsOpen] = useState(false)
  /** Index of the photo open in the full-screen PhotoViewer, if any. */
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)
  /** The Plus button's nested "Mahlzeit hinzufügen" sheet is open. */
  const [appending, setAppending] = useState(false)
  /** Mirrors the inline DictationButton's own recording state — see its `onListeningChange`. */
  const [dictating, setDictating] = useState(false)
  // Set right after a successful save if the description mentions a
  // supplement not yet checked off today — non-null switches the whole sheet
  // over to the confirmation panel below instead of closing immediately.
  const [matchedSupplements, setMatchedSupplements] = useState<SupplementMatch[] | null>(null)
  const [confirmedSupplementIds, setConfirmedSupplementIds] = useState<Set<string>>(new Set())
  const [barcodeStep, setBarcodeStep] = useState<'idle' | 'scanning' | 'looking-up' | 'not-found'>('idle')
  const [barcodeLoadError, setBarcodeLoadError] = useState<string | null>(null)
  // Loaded on demand rather than imported at the top of this file: pulling
  // in @zxing/library (a barcode-decoding engine, ~250kB) for every meal
  // edit — the vast majority of which never touch the scanner — bloated
  // the app's single largest chunk by more than 2x. A plain dynamic
  // import(), not lazyRetry: lazyRetry's whole recovery move is a forced
  // page reload, which is the right call for a stale route chunk but would
  // throw away this open sheet's in-progress meal to recover a scanner
  // button the user can simply tap again — same reasoning as the PDF
  // export's dynamic import elsewhere in this codebase.
  const [BarcodeScannerComp, setBarcodeScannerComp] = useState<BarcodeScannerType | null>(null)
  // Wherever the sheet needs the whole thing — a docked field no longer
  // reflects what's on screen. Review swaps the field for the nutrition
  // form; the recipe picker and the barcode scanner replace it outright.
  // Each of those views used to sit clipped under whatever peek height the
  // field itself had needed a moment before (the field's own height has
  // nothing to do with a recipe list's or the scanner's), reachable only by
  // a drag nothing on screen hinted at.
  // Coming BACK to step 1 from review also refits (v2.7): the sheet keeps
  // whatever height review had, and the input step's content is a different
  // size. Only on that transition, never on mount — the sheet must still open
  // as just the text field.
  const previousStep = useRef(step)
  useEffect(() => {
    const cameBack = previousStep.current === 'review' && step === 'input'
    previousStep.current = step
    if (step === 'review' || pickingRecipe || barcodeStep !== 'idle' || matchedSupplements || cameBack) {
      expandSheet()
    }
  }, [step, pickingRecipe, barcodeStep, matchedSupplements, expandSheet])

  const snapshot: MealDraft = {
    step,
    hasResult,
    mealDate,
    description,
    photos,
    mealType,
    title,
    nutrition,
    ingredients,
    micronutrients,
    note,
    manuallyEdited,
  }
  const draft = useDraftAutosave(draftId, snapshot, !isSameDraft(snapshot, baseline), stripPhotos)

  /** Drops the restored values and returns the sheet to how it opened. */
  function discardDraft() {
    setStep(baseline.step)
    setHasResult(baseline.hasResult)
    setMealDate(baseline.mealDate)
    setDescription(baseline.description)
    setPhotos(baseline.photos)
    setMealType(baseline.mealType)
    setTitle(baseline.title)
    setNutrition(baseline.nutrition)
    setIngredients(baseline.ingredients)
    setMicronutrients(baseline.micronutrients)
    setNote(baseline.note)
    setManuallyEdited(baseline.manuallyEdited)
    setRestoredNotice(false)
    draft.discard()
  }

  // Swiping right does what the back control on this step does. Null while
  // there is nothing to go back to, so the gesture stays inert on step one.
  const swipeBack = useSwipeBack(pickingRecipe ? () => setPickingRecipe(false) : step === 'review' ? () => setStep('input') : null)

  // Step 1's collapsed-height pane (below) always opens scrolled to its own
  // bottom, so the description field — the last thing in that pane's DOM —
  // is what's actually on screen first, with the recipe/photo/barcode row,
  // any photo preview, hints and suggestions starting scrolled out of view
  // above it. `stickToBottomRef` keeps it pinned there as that content
  // arrives (a photo attached, suggestions loading in) — but only until the
  // user actually scrolls themselves, the same "stay pinned unless the user
  // took over" rule a chat view uses for new messages.
  const step1ScrollRef = useRef<HTMLDivElement>(null)
  const step1ContentRef = useRef<HTMLDivElement>(null)
  const stickToBottomRef = useRef(true)
  useLayoutEffect(() => {
    const scrollNode = step1ScrollRef.current
    const contentNode = step1ContentRef.current
    if (!scrollNode || !contentNode) return
    // Scrolled to bottom immediately on mount — and the observer is on the
    // CONTENT node, not the (fixed-height) scroll container itself: the
    // container's own box never changes size, so only watching its content
    // catches a later-arriving photo preview or suggestion list actually
    // growing the scrollable area.
    scrollNode.scrollTop = scrollNode.scrollHeight
    const observer = new ResizeObserver(() => {
      if (stickToBottomRef.current) scrollNode.scrollTop = scrollNode.scrollHeight
    })
    observer.observe(contentNode)
    return () => observer.disconnect()
  }, [])

  function handleStep1Scroll(event: React.UIEvent<HTMLDivElement>) {
    const node = event.currentTarget
    stickToBottomRef.current = node.scrollHeight - node.scrollTop - node.clientHeight < 4
  }

  const scaleIngredient = useIngredientScaling()

  /**
   * Append mode's single exit: hands the result to the editor underneath and
   * closes. Returns false outside append mode, so each source below just
   * carries on into its own review step as before.
   */
  function deliverAppend(food: AppendedFood): boolean {
    if (!onAppend) return false
    onAppend(food)
    draft.clear()
    requestClose()
    return true
  }

  /**
   * The receiving end, in the editor that opened the Plus sheet: the new
   * food becomes further ingredient rows of this meal and the totals are
   * re-summed from all rows. A meal that so far had totals but no breakdown
   * is first turned into one row of its own, so its numbers aren't dropped
   * from the new sum.
   */
  function handleAppend(food: AppendedFood) {
    const existing: Ingredient[] =
      ingredients && ingredients.length > 0
        ? ingredients
        : nutrition.kcal > 0 || nutrition.protein > 0 || nutrition.carbs > 0 || nutrition.fat > 0
          ? [asSingleIngredient(title.trim() || 'Mahlzeit', nutrition)]
          : []
    const added = food.ingredients && food.ingredients.length > 0 ? food.ingredients : [asSingleIngredient(food.title || 'Lebensmittel', food.nutrition)]
    const next = [...existing, ...added]
    setIngredients(next)
    setNutrition(sumIngredients(next))
    setMicronutrients((current) => addMicronutrients(current, food.micronutrients))
    setDescription((prev) => (prev.trim() && food.description.trim() ? `${prev.trim()}, ${food.description.trim()}` : prev.trim() || food.description.trim()))
    setTitle((prev) => prev.trim() || food.title)
    setPhotos((prev) => [...prev, ...food.photos].slice(0, MAX_MEAL_PHOTOS))
    setIngredientsOpen(true)
  }

  const hasApiKey = Boolean(getApiKey())
  // Without speech recognition there's no mic to show, so the slot is the send button from the start.
  const speechSupported = isSpeechRecognitionSupported()
  const recipes = useAllRecipes()

  function handleSelectRecipe(recipe: Recipe) {
    if (
      deliverAppend({
        title: recipe.title,
        description: recipe.title,
        photos: [],
        nutrition: recipe.nutrition,
        ingredients: recipe.ingredients,
        micronutrients: recipe.micronutrients,
      })
    )
      return
    setTitle(recipe.title)
    setNutrition(recipe.nutrition)
    setIngredients(recipe.ingredients)
    // Recipes saved before micronutrient estimation existed carry none —
    // stays undefined rather than a fake all-zero value, same reasoning as
    // Meal.micronutrients itself (see db.ts): "never estimated" and
    // "estimated as roughly zero" are different facts, and only the first
    // is true here.
    setMicronutrients(recipe.micronutrients)
    setNote(undefined)
    setManuallyEdited(false)
    setHasResult(true)
    setPickingRecipe(false)
    setStep('review')
  }

  function handleSelectSuggestion(suggestion: MealSuggestion) {
    if (
      deliverAppend({
        title: suggestion.title,
        description: suggestion.description,
        photos: [],
        nutrition: suggestion.nutrition,
        ingredients: suggestion.ingredients,
        micronutrients: suggestion.micronutrients,
      })
    )
      return
    setTitle(suggestion.title)
    setNutrition(suggestion.nutrition)
    setIngredients(suggestion.ingredients)
    setMicronutrients(suggestion.micronutrients)
    setNote(undefined)
    setManuallyEdited(false)
    setHasResult(true)
    setStep('review')
  }

  // Same routine meal, but not quite today's version of it — "the usual, plus
  // a banana" — so this stays on step one with the description filled in
  // rather than jumping to numbers that no longer match what's about to be
  // eaten. Re-running the estimate (not just editing the old numbers by hand)
  // is the point: the text is what changed, so the text should drive it.
  function handleEditSuggestion(suggestion: MealSuggestion) {
    setTitle(suggestion.title)
    setDescription(suggestion.description)
    setHasResult(false)
  }

  async function handleDictationDone(rawText: string) {
    setCleaningUp(true)
    setError(null)
    try {
      const cleaned = await cleanUpDictation(rawText)
      setDescription((current) => (current.trim() ? `${current.trim()} ${cleaned}` : cleaned))
    } catch (err) {
      // Cleanup failing shouldn't lose the recording — fall back to the raw transcript.
      setDescription((current) => (current.trim() ? `${current.trim()} ${rawText}` : rawText))
      if (err instanceof GeminiError) setError(err.message)
    } finally {
      setCleaningUp(false)
    }
  }

  async function handleEstimate() {
    if (!description.trim() && photos.length === 0) {
      setError('Bitte beschreibe die Mahlzeit oder füge ein Foto hinzu.')
      return
    }
    setEstimating(true)
    setError(null)
    try {
      const result = await estimateNutrition({ description, photoDataUrls: photos })
      const resultNutrition = { kcal: result.kcal, protein: result.protein, carbs: result.carbs, fat: result.fat }
      if (
        deliverAppend({
          title: title.trim() || result.suggestedTitle,
          description,
          photos,
          nutrition: resultNutrition,
          ingredients: result.ingredients,
          micronutrients: result.micronutrients,
        })
      )
        return
      setTitle((current) => current || result.suggestedTitle)
      setNutrition({ kcal: result.kcal, protein: result.protein, carbs: result.carbs, fat: result.fat })
      setIngredients(result.ingredients)
      setMicronutrients(result.micronutrients)
      setNote(result.note)
      setManuallyEdited(false)
      setHasResult(true)
      setStep('review')
    } catch (err) {
      setError(err instanceof GeminiError ? err.message : 'Unbekannter Fehler bei der Schätzung.')
    } finally {
      setEstimating(false)
    }
  }

  function handleIngredientAmountChange(index: number, newAmount: number) {
    // Computed from the current value rather than inside a setIngredients
    // updater: the updater also has to set the totals and the edited flag, and
    // an updater that calls other setState functions is impure — StrictMode
    // double-invokes it, so those side effects ran twice per keystroke.
    if (!ingredients) return
    const next = scaleIngredient(ingredients, index, newAmount)
    setIngredients(next)
    setNutrition(sumIngredients(next))
    setManuallyEdited(true)
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    const now = Date.now()
    const meal: Meal = {
      id: initial?.id ?? newMealId(),
      date: mealDate,
      mealType,
      title: title.trim() || 'Mahlzeit',
      description,
      photos,
      nutrition,
      ingredients,
      micronutrients,
      note,
      manuallyEdited,
      createdAt: initial?.createdAt ?? now,
      updatedAt: now,
    }
    try {
      await saveMeal(meal)
      draft.clear()
      // Only propose, never add automatically (explicit product decision):
      // a mention in the text is a strong hint, not certainty someone
      // actually took it, so this stops at "here's what we noticed" and
      // waits for a tap before touching the user's supplement list or log.
      const matches = await findUnconfirmedSupplementMatches(meal.description, meal.date)
      if (matches.length > 0) {
        setMatchedSupplements(matches)
      } else {
        requestClose()
      }
    } catch (err) {
      // Without this, a failed write (full storage, a browser/IndexedDB
      // hiccup, …) left the editor stuck on a disabled "Speichern…" button
      // with no explanation — the meal silently never made it into the feed.
      setError(describeSaveError(err, 'Mahlzeit'))
    } finally {
      setSaving(false)
    }
  }

  /**
   * A scanned barcode goes straight to Open Food Facts, per-100g, and — on
   * a match — straight into this meal's own fields rather than a separate
   * "food database" step: the app has no product catalog of its own to
   * save into first, so there's nothing a middle step would add except a
   * second confirmation for data that's already exact, unlike an AI guess.
   * Kept as its own ingredient (amount 100, unit "g") rather than folded
   * only into the totals, so the review step's existing per-ingredient
   * amount field is immediately how someone corrects the portion size —
   * "the tub was 250g, not 100g" is a number edit, not a re-scan.
   *
   * Appends rather than replaces: a meal is often more than one scanned
   * product (a yogurt AND its topping, both packaged) — replacing here
   * would silently throw away whatever was already scanned or typed. (Adding
   * a further product from the editor goes through its Plus button now,
   * which opens this same sheet in append mode, see deliverAppend.) Title/description follow the same rule: the first scan sets
   * them outright, a later one appends to the description without
   * clobbering a title the user may have already edited themselves.
   */
  async function handleBarcodeDetected(barcode: string) {
    setBarcodeStep('looking-up')
    const match = await lookupFoodByBarcode(barcode)
    if (!match) {
      setBarcodeStep('not-found')
      return
    }
    const newIngredient: Ingredient = {
      name: match.name,
      amount: 100,
      unit: 'g',
      kcal: match.kcal100g,
      protein: match.protein100g,
      carbs: match.carbs100g,
      fat: match.fat100g,
    }
    if (
      deliverAppend({
        title: match.name,
        description: match.name,
        photos: [],
        nutrition: { kcal: newIngredient.kcal, protein: newIngredient.protein, carbs: newIngredient.carbs, fat: newIngredient.fat },
        ingredients: [newIngredient],
        micronutrients: undefined,
      })
    )
      return
    const nextIngredients = ingredients && ingredients.length > 0 ? [...ingredients, newIngredient] : [newIngredient]
    setIngredients(nextIngredients)
    setNutrition(sumIngredients(nextIngredients))
    setDescription((prev) => (prev.trim() ? `${prev}, ${match.name}` : match.name))
    setTitle((prev) => prev.trim() || match.name)
    setManuallyEdited(false)
    setHasResult(true)
    setStep('review')
    setBarcodeStep('idle')
  }

  async function openBarcodeScanner() {
    setBarcodeLoadError(null)
    try {
      const { BarcodeScanner } = await import('./BarcodeScanner')
      setBarcodeScannerComp(() => BarcodeScanner)
      setBarcodeStep('scanning')
    } catch (err) {
      setBarcodeLoadError(
        err instanceof Error && /import|fetch|network/i.test(err.message)
          ? 'Scanner-Modul konnte nicht geladen werden. Internetverbindung prüfen und erneut versuchen.'
          : 'Scanner konnte nicht gestartet werden.',
      )
    }
  }

  if (barcodeStep === 'scanning' && BarcodeScannerComp) {
    return <BarcodeScannerComp onDetected={handleBarcodeDetected} onCancel={() => setBarcodeStep('idle')} />
  }
  if (barcodeStep === 'looking-up') {
    return (
      <div className="flex flex-col items-center gap-3 p-5 pt-7">
        <BouncingDots />
        <p className="text-sm text-ink-soft">Produkt wird gesucht…</p>
      </div>
    )
  }
  if (barcodeStep === 'not-found') {
    return (
      <div className="flex flex-col gap-4 p-5 pt-7">
        <h2 className="font-display text-lg font-semibold text-ink">Kein Produkt gefunden</h2>
        <p className="text-sm text-ink-soft">
          Dieser Barcode ist bei Open Food Facts nicht hinterlegt, oder der Eintrag hat keine vollständigen
          Nährwertangaben. Du kannst es erneut versuchen oder die Mahlzeit wie gewohnt beschreiben.
        </p>
        <button
          type="button"
          onClick={() => setBarcodeStep('scanning')}
          className="w-full rounded-2xl bg-accent/12 py-3 text-sm font-semibold text-accent hover:bg-accent/20"
        >
          Erneut scannen
        </button>
        <button
          type="button"
          onClick={() => setBarcodeStep('idle')}
          className="w-full rounded-2xl bg-bg py-3 text-sm font-medium text-ink-soft hover:bg-line"
        >
          Manuell eingeben
        </button>
      </div>
    )
  }

  /**
   * Confirms one detected supplement: adds it to the user's list first if
   * it isn't already there (with the meal's own type standing in for a
   * time-of-day slot, the only signal available for something never
   * configured before), then checks it off for today either way.
   */
  async function confirmSupplementMatch(match: SupplementMatch) {
    let mySupplementId = match.existingId
    let timeOfDay = mealTypeToSupplementTimeOfDay(mealType)
    if (mySupplementId) {
      // Already on the list — check off one of ITS OWN configured slots,
      // not the meal-derived one: a slot outside my.timesOfDay would log an
      // entry the adherence score and the checklist UI both silently
      // ignore (see SupplementScoreCard's activeTimes filter), an invisible
      // no-op that would look like nothing happened.
      const existing = await db.mySupplements.get(mySupplementId)
      timeOfDay = existing?.timesOfDay[0] ?? timeOfDay
    } else {
      await addMySupplement({ supplementId: match.supplement.id, dosage: match.supplement.typicalDosage, timesOfDay: [timeOfDay] })
      const created = await db.mySupplements.where('supplementId').equals(match.supplement.id).first()
      if (!created) return
      mySupplementId = created.id
    }
    await toggleSupplementCheck(mySupplementId, mealDate, timeOfDay)
    setConfirmedSupplementIds((cur) => new Set(cur).add(match.supplement.id))
  }

  // A full swap of the sheet's content rather than a third carousel step:
  // the meal is already saved at this point, so there's nothing left to
  // "go back" to, and reusing the input/review translateX carousel for one
  // more state it was never built for risked breaking both of the states
  // it already handles correctly.
  if (matchedSupplements) {
    return (
      <div className="flex flex-col gap-4 p-5 pt-7">
        <h2 className="font-display text-lg font-semibold text-ink">Supp erkannt</h2>
        <p className="text-sm text-ink-soft">
          In deiner Beschreibung erwähnt — heute als eingenommen markieren?
        </p>
        <div className="flex flex-col gap-2">
          {matchedSupplements.map((match) => {
            const confirmed = confirmedSupplementIds.has(match.supplement.id)
            return (
              <div key={match.supplement.id} className="flex items-center justify-between gap-3 rounded-2xl bg-bg px-4 py-3">
                <span className="min-w-0 truncate text-sm font-medium text-ink">{match.supplement.name}</span>
                <button
                  type="button"
                  onClick={() => confirmSupplementMatch(match)}
                  disabled={confirmed}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    confirmed ? 'bg-surface text-ink-soft' : 'bg-accent/12 text-accent hover:bg-accent/20'
                  }`}
                >
                  {confirmed ? 'Erledigt' : 'Als eingenommen markieren'}
                </button>
              </div>
            )
          })}
        </div>
        <button
          type="button"
          onClick={requestClose}
          className="mt-2 w-full rounded-2xl bg-accent py-3 text-sm font-semibold text-bg hover:opacity-90"
        >
          Fertig
        </button>
      </div>
    )
  }

  return (
    <>
      {/* Step 1 opens showing nothing but the grip and the text field
          (v2.7, explicit request) — so on that step this is only the room
          the absolutely-positioned grip needs; the title and the forward
          arrow moved into the scrolling area above the field, revealed
          together with the action buttons when the sheet is pulled open. */}
      {step === 'review' ? (
        <div ref={headerRef} className="flex shrink-0 items-center justify-between p-5 pb-4 pt-7">
          <button onClick={() => setStep('input')} className="text-ink-soft hover:text-ink" aria-label="Zurück">
            <BackIcon />
          </button>
        </div>
      ) : (
        <div ref={headerRef} className="h-7 shrink-0" />
      )}

      {restoredNotice && (
        <div ref={bannerRef} className="shrink-0 px-5">
          <DraftRestoredBanner onDiscard={discardDraft} />
        </div>
      )}

      <div
        ref={carouselRef}
        // Always flex-1 (v2.7): with the input step sized to its content
        // only, any height the sheet had beyond that — and it had plenty,
        // since the expanded height used to be measured off the taller review
        // step — piled up as an empty band BELOW the text field, the "Lücke"
        // that stayed even with the keyboard up.
        className="flex min-h-0 flex-1 overflow-hidden"

        {...swipeBack}
      >
        <div
          className="flex w-full shrink-0 transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${step === 'review' ? 100 : 0}%)` }}
        >
          {/* Step 1: input */}
          <div className="flex w-full shrink-0 flex-col overflow-hidden">
          <div
            ref={pickingRecipe ? undefined : step1ScrollRef}
            onScroll={pickingRecipe ? undefined : handleStep1Scroll}
            // Only the step on screen is tagged (v2.7): Sheet sizes "open"
            // from the tallest tagged region, and the off-screen review step
            // being tagged too is what made the input step open far taller
            // than its own content.
            data-sheet-collapse={step === 'input' ? '' : undefined}
            className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5"
          >
            {pickingRecipe ? (
              <div className="flex flex-col gap-4">
                <button
                  type="button"
                  onClick={() => setPickingRecipe(false)}
                  className="self-start text-xs font-medium text-ink-soft hover:text-ink"
                >
                  ← Zurück zur Beschreibung
                </button>
                {recipes === undefined ? (
                  <p className="py-6 text-center text-sm text-ink-soft">Lädt…</p>
                ) : recipes.length === 0 ? (
                  <p className="py-6 text-center text-sm text-ink-soft">
                    Noch keine Rezepte gespeichert. Unter „Rezepte" in der Navigation anlegen.
                  </p>
                ) : (
                  MEAL_TYPE_ORDER.map((type) => {
                    const typeRecipes = recipes.filter((r) => r.category === type)
                    if (typeRecipes.length === 0) return null
                    return (
                      <div key={type}>
                        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
                          {MEAL_TYPE_LABELS[type]}
                        </span>
                        <div className="flex flex-col gap-1.5">
                          {typeRecipes.map((r) => (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => handleSelectRecipe(r)}
                              className="rounded-2xl border border-line px-3 py-2.5 text-left hover:bg-bg"
                            >
                              <span className="block text-sm font-medium text-ink">{r.title}</span>
                              <span className="text-xs text-ink-soft">{Math.round(r.nutrition.kcal)} kcal</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            ) : (
              <div ref={step1ContentRef} className="flex min-h-full flex-col justify-end gap-4 pb-3">
                {/* Everything that pulling the sheet open reveals, bottom-
                    aligned so it grows up out of the field: title, notices,
                    suggestions, and — directly above the field — the three
                    other ways to describe a meal plus the attached photos
                    (v2.7: these used to sit in the docked row under the
                    field; now the closed sheet is just the field). */}
                <div className="flex items-center justify-between pt-4">
                  <h2 className="font-display text-lg font-semibold text-ink">{initial ? 'Mahlzeit bearbeiten' : onAppend ? 'Lebensmittel hinzufügen' : 'Mahlzeit hinzufügen'}</h2>
                  {hasResult && (
                    <button
                      onClick={() => setStep('review')}
                      className="text-ink-soft hover:text-ink"
                      aria-label="Weiter zu den Nährwerten"
                    >
                      <ForwardIcon />
                    </button>
                  )}
                </div>

                {!hasApiKey && (
                  <p className="rounded-2xl bg-fat/15 px-3 py-2 text-xs text-ink">
                    Kein API-Key hinterlegt.{' '}
                    <Link to="/settings/api" onClick={requestClose} className="font-semibold underline">
                      Jetzt in den Einstellungen eintragen
                    </Link>
                    , um Nährwerte automatisch schätzen zu lassen.
                  </p>
                )}

                {barcodeLoadError && <p className="text-sm font-medium text-danger">{barcodeLoadError}</p>}

                <MealSuggestions mealType={mealType} onPick={handleSelectSuggestion} onEdit={handleEditSuggestion} />

                {/* Scan, Rezept, Kamera — no count badges (v2.7, explicit
                    request); the thumbnails to their right show what's
                    attached instead, scrolling sideways once there are more
                    than fit. Not tappable here, only the × removes one. */}
                <div className="flex items-end gap-3">
                  <div className="flex shrink-0 items-center gap-3">
                    <ActionButton label="Barcode scannen" onClick={openBarcodeScanner}>
                      <BarcodeIcon />
                    </ActionButton>
                    <ActionButton label="Rezept auswählen" onClick={() => setPickingRecipe(true)}>
                      <RecipeIcon />
                    </ActionButton>
                    <PhotoMenuButton count={photos.length} onAdd={(p) => setPhotos((prev) => [...prev, p])} />
                  </div>
                  <PhotoThumbnailStrip
                    photos={photos}
                    onRemove={(index) => setPhotos((prev) => prev.filter((_, i) => i !== index))}
                    className="flex-1"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Docked: outside the scroll area, so its height is the sheet's
              collapsed height and nothing above can bleed into it.
              `glass-docked` (index.css) is the liquid-glass treatment for
              this specific spot — no `backdrop-filter`: the sheet behind is
              opaque, so a blur here would cost a compositing layer for a
              provably invisible result (screenshots with and without were
              pixel-identical), the same finding that kept plain `.glass`
              off this row in the first place. The gradient/border/shadow
              that actually reads as "glass" stays. */}
          {!pickingRecipe && (
            <div
              ref={inputRowRef}
              data-sheet-peek
              // Typed text or an attached photo holds the sheet open: pulling
              // down folds it back to just this row, but no further (v2.7,
              // explicit request — the field must stay visible). The grip's
              // tap still closes it; the draft is kept either way.
              data-sheet-hold={description.trim() || photos.length > 0 ? '' : undefined}
              className="glass-docked sheet-dock-pad shrink-0 px-5 pt-3"
            >
              <div className="flex items-end gap-2">
                <div className="relative min-w-0 flex-1">
                  <AutoGrowTextarea
                    value={description}
                    onChange={setDescription}
                    disabled={cleaningUp}
                    // One line to start with, level with the round button
                    // beside it; it grows from here.
                    minHeight={44}
                    // Blanked while recording: the waveform below takes over
                    // the placeholder's job of saying "nothing here yet".
                    placeholder={dictating ? '' : 'Was hast du gegessen?'}
                    className={`glass-subtle glass-subtle-themed w-full rounded-2xl px-3.5 py-3 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent/40 ${
                      cleaningUp ? 'opacity-50' : ''
                    }`}
                  />
                  {/* Recording feedback in the field itself, where the
                      placeholder would start; never in the way of a tap. */}
                  <AnimatePresence>
                    {dictating && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={prefersReducedMotion ? REDUCED_MOTION_TRANSITION : SPRING_SNAPPY}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
                      >
                        <DictationWaveform />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                {/* One round button beside the field (v2.7, explicit
                    request: the mic in a circle to the right of the text
                    line). It's the mic while there's nothing to send, and
                    turns into the send arrow once there's text or a photo —
                    the same slot a messenger uses for both, so there's only
                    ever one obvious next step. */}
                <div className="relative h-11 w-11 shrink-0">
                  <AnimatePresence initial={false} mode="popLayout">
                    {description.trim() || photos.length > 0 || !speechSupported ? (
                      <motion.span
                        key="send"
                        className="absolute inset-0"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={prefersReducedMotion ? REDUCED_MOTION_TRANSITION : SPRING_SNAPPY}
                      >
                        <ActionButton
                          label="Nährwerte schätzen"
                          onClick={handleEstimate}
                          disabled={estimating || cleaningUp || !hasApiKey}
                          primary
                        >
                          {estimating ? <BouncingDots /> : <SendIcon />}
                        </ActionButton>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="mic"
                        className="absolute inset-0"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={prefersReducedMotion ? REDUCED_MOTION_TRANSITION : SPRING_SNAPPY}
                      >
                        <DictationButton
                          onRecordingDone={handleDictationDone}
                          onListeningChange={setDictating}
                          disabled={cleaningUp}
                          variant="action"
                        />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              {cleaningUp && (
                <p className="mt-1.5 flex items-center gap-2 text-xs text-ink-soft">
                  <BouncingDots /> Diktat wird bereinigt…
                </p>
              )}
              {estimating && (
                <div className="mt-2" role="status">
                  <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-line">
                    <div className="progress-indeterminate" />
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">Nährwerte werden geschätzt…</p>
                </div>
              )}
              {/* Here rather than in the scrolling area above: an error about
                  the estimate has to be visible from the closed sheet too. */}
              {error && step === 'input' && <p className="mt-1.5 text-sm font-medium text-danger">{error}</p>}
            </div>
          )}
          </div>

          {/* Step 2: review — the editor. Same split as step 1 (v2.7,
              explicit request): Datum, Mahlzeit and Speichern are docked at
              the bottom, and pulling the sheet down folds away only what's
              above them (photos, Titel, Nährwerte, Zutaten). Only the step on
              screen carries the Sheet's collapse/peek markers — see step 1. */}
          <div className="flex w-full shrink-0 flex-col overflow-hidden">
            <div
              data-sheet-collapse={step === 'review' ? '' : undefined}
              className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5"
            >
              <div className="flex flex-col gap-4 pb-4">
                {/* Tappable here (unlike step 1's): opens the full-screen
                    overview to swipe through them. */}
                {photos.length > 0 && (
                  <PhotoThumbnailStrip photos={photos} onOpen={(index) => setViewerIndex(index)} />
                )}

                <label className="flex flex-col gap-1">
                  <span className="text-xs text-ink-soft">Titel</span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Titel des Gerichts"
                    className="field rounded-2xl px-3 py-2 text-sm"
                  />
                </label>

                <div>
                  <span className="mb-2 block text-xs text-ink-soft">
                    Nährwerte {manuallyEdited && <span className="font-semibold text-accent">(manuell angepasst)</span>}
                  </span>
                  <NutritionFields
                    value={nutrition}
                    onChange={(next) => {
                      setNutrition(next)
                      setManuallyEdited(true)
                    }}
                  />
                </div>

                {ingredients && ingredients.length > 0 && (
                  <div>
                    {/* Closed by default: Zutaten is the one section that can
                        genuinely run long (a multi-ingredient dish, easily a
                        dozen rows). */}
                    <button
                      type="button"
                      onClick={() => setIngredientsOpen((v) => !v)}
                      className="mb-2 flex w-full items-center justify-between text-left"
                    >
                      <span className="text-xs text-ink-soft">Zutaten ({ingredients.length})</span>
                      <ChevronDownIcon open={ingredientsOpen} />
                    </button>
                    <Collapse open={ingredientsOpen}>
                      <div className="flex flex-col gap-2 pb-2">
                        {ingredients.map((ing, i) => (
                          <div key={i} className="rounded-2xl border border-line p-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-ink">{ing.name}</span>
                              <div className="flex shrink-0 items-center gap-1">
                                <NumberField
                                  value={ing.amount}
                                  onChange={(next: number) => handleIngredientAmountChange(i, next)}
                                  ariaLabel={`Menge für ${ing.name}`}
                                  className="field w-16 rounded-lg px-1.5 py-1 text-right text-xs"
                                />
                                <span className="text-xs text-ink-soft">{ing.unit}</span>
                              </div>
                            </div>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              <MacroBadge type="kcal" value={ing.kcal} size="sm" />
                              <MacroBadge type="protein" value={ing.protein} size="sm" />
                              <MacroBadge type="carbs" value={ing.carbs} size="sm" />
                              <MacroBadge type="fat" value={ing.fat} size="sm" />
                            </div>
                            {ing.note && <p className="mt-1.5 text-xs italic text-ink-soft">{ing.note}</p>}
                          </div>
                        ))}
                      </div>
                      <div className="mb-2 flex justify-end">
                        <InfoButton label="Wie wirkt sich eine Mengenänderung aus?" title="Menge ändern">
                          Menge ändern skaliert die Nährwerte dieser Zutat automatisch (keine neue Schätzung).
                        </InfoButton>
                      </div>
                    </Collapse>
                  </div>
                )}
              </div>
            </div>

            <div
              data-sheet-peek={step === 'review' ? '' : undefined}
              // The editor holds real input from the first moment, so a pull
              // only ever folds it down to this row, never away — the grip's
              // tap closes it.
              data-sheet-hold={step === 'review' ? '' : undefined}
              className="glass-docked sheet-dock-pad flex shrink-0 flex-col gap-3 px-5 pt-3"
            >
              <label className="flex flex-col gap-1">
                <span className="text-xs text-ink-soft">Datum</span>
                <input
                  type="date"
                  value={mealDate}
                  onChange={(e) => e.target.value && setMealDate(e.target.value)}
                  className="field rounded-2xl px-3 py-2 text-sm"
                />
              </label>

              <div>
                <span className="mb-1 block text-xs text-ink-soft">Mahlzeit</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {MEAL_TYPE_ORDER.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setMealType(type)}
                      className={`rounded-xl px-2 py-3 text-xs font-medium transition ${
                        mealType === type ? 'bg-accent/20 text-ink' : 'bg-bg text-ink-soft hover:bg-line'
                      }`}
                    >
                      {MEAL_TYPE_LABELS[type]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Speichern with a small Plus at its right end (v2.7,
                  explicit request — replaces "Weiteres Produkt scannen"): the
                  Plus opens the empty "Mahlzeit hinzufügen" sheet on top, and
                  whatever comes out of it (estimate, recipe, suggestion, scan)
                  is appended to THIS meal as further ingredients rather than
                  saved as a meal of its own. Pulling that sheet away adds
                  nothing. */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="glass-accent flex flex-1 items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {saving ? 'Speichern…' : 'Speichern'}
                </button>
                <button
                  type="button"
                  onClick={() => setAppending(true)}
                  aria-label="Weiteres Lebensmittel hinzufügen"
                  title="Weiteres Lebensmittel hinzufügen"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/12 text-accent transition hover:bg-accent/20 active:scale-95"
                >
                  <PlusIcon />
                </button>
              </div>

              {error && step === 'review' && <p className="text-sm font-medium text-danger">{error}</p>}
            </div>
          </div>
        </div>
      </div>

      {viewerIndex !== null && (
        <PhotoViewer photos={photos} startIndex={viewerIndex} onClose={() => setViewerIndex(null)} />
      )}
      {appending && (
        <MealEditor date={mealDate} defaultMealType={mealType} onAppend={handleAppend} onClose={() => setAppending(false)} />
      )}
    </>
  )
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
  )
}

function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      className={`h-4 w-4 shrink-0 text-ink-soft transition-transform ${open ? 'rotate-180' : ''}`}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
    </svg>
  )
}

function ForwardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  )
}

/**
 * One-tap starting points, below the actions.
 *
 * Ranked by what tends to be logged at this time of day, what's logged often,
 * and what was logged recently (see lib/mealSuggestions.ts). Picking one skips
 * straight to the review step: it's a meal that already has its numbers, so
 * there is nothing left to estimate. The pencil is the escape hatch for "the
 * usual, but not quite" — it drops the description back into step one instead,
 * so it can be amended and re-estimated rather than reusing stale numbers.
 *
 * Renders nothing at all until there's history worth offering — an empty
 * "Vorschläge" heading on a fresh install would be a promise the app can't
 * keep yet.
 */
function MealSuggestions({
  mealType,
  onPick,
  onEdit,
}: {
  mealType: MealType
  onPick: (s: MealSuggestion) => void
  onEdit: (s: MealSuggestion) => void
}) {
  const suggestions = useMealSuggestions(mealType, 6)
  if (!suggestions || suggestions.length === 0) return null

  return (
    <div>
      <span className="mb-1.5 block text-xs text-ink-soft">Vorschläge</span>
      <StaggeredList className="flex flex-col gap-1.5">
        {suggestions.map((s) => (
          <div key={s.title} className="flex items-center gap-1 rounded-2xl border border-line pr-1.5">
            <button
              type="button"
              onClick={() => onPick(s)}
              className="flex min-w-0 flex-1 items-center justify-between gap-3 py-2.5 pl-3 text-left transition active:opacity-70"
            >
              {/* `flex-1` alongside `min-w-0` is what actually lets this
                  shrink. With min-w-0 alone the column still sized to its
                  content, so a long meal title pushed the row wider than the
                  sheet — and since the step pane scrolls, the whole sheet
                  could be dragged sideways. */}
              <span className="min-w-0 flex-1">
                {/* Two lines, then ellipsis: one line cut most real titles off
                    mid-dish, and these are picked by reading them. */}
                <span className="block text-sm font-medium leading-snug text-ink line-clamp-2">{s.title}</span>
                {/* The same badges the Feed uses, so a meal looks the same
                    wherever it appears — recognising it here is the whole
                    point of the list. */}
                <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <MacroBadge type="kcal" value={s.nutrition.kcal} size="sm" />
                  <MacroBadge type="protein" value={s.nutrition.protein} size="sm" />
                  <MacroBadge type="carbs" value={s.nutrition.carbs} size="sm" />
                  <MacroBadge type="fat" value={s.nutrition.fat} size="sm" />
                </span>
              </span>
              <span className="shrink-0 text-ink-faint">
                <ChevronIcon direction="right" className="h-4 w-4" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => onEdit(s)}
              aria-label={`„${s.title}" bearbeiten statt direkt übernehmen`}
              title="Vor dem Übernehmen bearbeiten"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-faint transition active:scale-95 active:bg-bg hover:text-ink"
            >
              <EditIcon />
            </button>
          </div>
        ))}
      </StaggeredList>
    </div>
  )
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.5 4.5l3 3L7 20H4v-3L16.5 4.5z"
      />
    </svg>
  )
}

function RecipeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6.5c-1.5-1.3-3.6-2-6-2v13c2.4 0 4.5.7 6 2m0-13c1.5-1.3 3.6-2 6-2v13c-2.4 0-4.5.7-6 2m0-13v13"
      />
    </svg>
  )
}

function BarcodeIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className}>
      <path strokeLinecap="round" d="M4 5v14M8 5v14M11 5v14M13 5v14M16 5v14M20 5v14" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} className="h-5 w-5">
      <path strokeLinecap="round" d="M12 5v14M5 12h14" />
    </svg>
  )
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h13m0 0-5-5m5 5-5 5" />
    </svg>
  )
}
