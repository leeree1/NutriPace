import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MealPlanView } from '@/components/MealPlanView'
import { TrainingPlanView } from '@/components/TrainingPlanView'
import { todayIndex } from '@/lib/days'
import { usePlan } from './usePlan'

/** /dzis: posiłki i trening na bieżący dzień tygodnia. */
export function TodayPage() {
  const { plan } = usePlan()
  // Data jest ustalana raz przy wejściu na stronę, żeby render był czysty
  const [now] = useState(() => new Date())

  const dayCount = Math.max(plan.mealPlan.length, plan.trainingPlan.length)
  const index = todayIndex(dayCount, now)
  const mealDay = plan.mealPlan[index]
  const trainingDay = plan.trainingPlan[index]

  const sum = (pick: (meal: NonNullable<typeof mealDay>['meals'][number]) => number) =>
    (mealDay?.meals ?? []).reduce((total, meal) => total + pick(meal), 0)

  const dateLabel = now.toLocaleDateString('pl-PL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <>
      <section
        aria-labelledby="today-heading"
        className="space-y-2 rounded-xl bg-white p-5 text-center shadow-md"
      >
        <h2 id="today-heading" className="text-xl font-bold text-brand-700">
          Dziś: {mealDay?.day ?? trainingDay?.day ?? 'brak danych'}
        </h2>
        <p className="text-sm text-slate-500 first-letter:uppercase">{dateLabel}</p>
        {mealDay && (
          <p className="text-sm text-slate-600">
            <strong>{mealDay.totalKcal} kcal</strong> · białko <strong>{sum((m) => m.proteinG)} g</strong>{' '}
            · węglowodany <strong>{sum((m) => m.carbsG)} g</strong> · tłuszcze{' '}
            <strong>{sum((m) => m.fatG)} g</strong>
          </p>
        )}
        {dayCount > 0 && (
          <Link
            to={`/plan/${index + 1}`}
            className="inline-block text-sm font-semibold text-brand-600 underline underline-offset-2"
          >
            Zobacz ten dzień w planie
          </Link>
        )}
      </section>

      <MealPlanView day={mealDay} dayNumber={index + 1} />
      <TrainingPlanView day={trainingDay} dayNumber={index + 1} />
    </>
  )
}
