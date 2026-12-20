import type { KeyboardEvent } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { MealPlanView } from '@/components/MealPlanView'
import { TrainingPlanView } from '@/components/TrainingPlanView'
import { cn } from '@/lib/cn'
import { parseDayParam } from '@/lib/days'
import { DayPicker } from './DayPicker'
import { usePlan } from './usePlan'

type View = 'meals' | 'training'

const VIEWS: ReadonlyArray<{ id: View; label: string }> = [
  { id: 'meals', label: 'Jadłospis' },
  { id: 'training', label: 'Trening' },
]

/** /plan/:dzien: wybrany dzień (1–7) z zakładkami Jadłospis / Trening (`?widok=trening`). */
export function DayPage() {
  const { plan } = usePlan()
  const { dzien } = useParams()
  const navigate = useNavigate()
  const { search } = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const dayCount = Math.max(plan.mealPlan.length, plan.trainingPlan.length)
  const index = parseDayParam(dzien, dayCount)

  // Zły numer dnia (np. /plan/abc albo /plan/9) wraca do pierwszego dnia planu.
  if (index === null) return <Navigate to={dayCount > 0 ? '/plan/1' : '/dzis'} replace />

  const view: View = searchParams.get('widok') === 'trening' ? 'training' : 'meals'
  const dayNames = Array.from(
    { length: dayCount },
    (_, i) => plan.mealPlan[i]?.day ?? plan.trainingPlan[i]?.day ?? `Dzień ${i + 1}`,
  )
  const hasTrainingDays = plan.trainingPlan.some(
    (day) => !day.isRestDay && day.exercises.length > 0,
  )

  // Zmiana dnia zostawia wybraną zakładkę (adres zachowuje ?widok=...).
  const selectDay = (i: number) => navigate({ pathname: `/plan/${i + 1}`, search })
  const selectView = (next: View) =>
    setSearchParams(next === 'training' ? { widok: 'trening' } : {}, { replace: true })

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next: number | null = null
    if (event.key === 'ArrowRight') next = (i + 1) % VIEWS.length
    if (event.key === 'ArrowLeft') next = (i - 1 + VIEWS.length) % VIEWS.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = VIEWS.length - 1
    if (next === null) return

    event.preventDefault()
    selectView(VIEWS[next].id)
    document.getElementById(`tab-${VIEWS[next].id}`)?.focus()
  }

  const showDayPicker = view === 'meals' || hasTrainingDays

  return (
    <>
      <div
        role="tablist"
        aria-label="Widok dnia"
        className="grid grid-cols-2 gap-1 rounded-xl bg-slate-200 p-1"
      >
        {VIEWS.map((item, i) => {
          const isActive = item.id === view
          return (
            <button
              key={item.id}
              id={`tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="day-panel"
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectView(item.id)}
              onKeyDown={(event) => handleTabKeyDown(event, i)}
              className={cn(
                'min-h-11 rounded-lg px-2 text-sm font-semibold transition-colors',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
                isActive ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900',
              )}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {showDayPicker && <DayPicker dayNames={dayNames} selected={index} onSelect={selectDay} />}

      <div id="day-panel" role="tabpanel" aria-labelledby={`tab-${view}`} className="space-y-4">
        {view === 'meals' && <MealPlanView day={plan.mealPlan[index]} dayNumber={index + 1} />}

        {view === 'training' &&
          (hasTrainingDays ? (
            <TrainingPlanView day={plan.trainingPlan[index]} dayNumber={index + 1} />
          ) : (
            <div role="status" className="rounded-xl bg-white p-6 text-center shadow-md">
              <p className="font-semibold text-slate-700">W tym planie nie ma dni treningowych.</p>
              <p className="mt-1 text-sm text-slate-500">
                Wypełnij ankietę ponownie i wybierz co najmniej jeden dzień treningowy w tygodniu.
              </p>
            </div>
          ))}
      </div>
    </>
  )
}
