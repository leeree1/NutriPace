import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Disclaimer } from '@/components/Disclaimer'
import { Button } from '@/components/ui/Button'
import type { NutriPlan } from '@/types/plan'
import { PlanNav } from './PlanNav'
import type { PlanContext } from './usePlan'

interface DashboardProps {
  plan: NutriPlan
  planId: string
  weeklyBudgetPln?: number
  onReset: () => void
}

/**
 * Layout podstron planu: podsumowanie, nawigacja i miejsce na podstronę (`Outlet`).
 * Dane planu trafiają do podstron przez kontekst (`usePlan`).
 */
export function Dashboard({ plan, planId, weeklyBudgetPln, onReset }: DashboardProps) {
  const { pathname } = useLocation()
  const contentRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef(pathname.split('/')[1])

  // Po przejściu do innej sekcji (Dziś / Plan / Zakupy) przenosimy fokus na treść, żeby czytnik
  // ekranu i klawiatura wiedziały, że strona się zmieniła. Zmiana dnia w tej samej sekcji
  // fokusu nie rusza, bo użytkownik zostaje przy wyborze dnia.
  useEffect(() => {
    const section = pathname.split('/')[1]
    if (section !== sectionRef.current) {
      sectionRef.current = section
      contentRef.current?.focus({ preventScroll: true })
    }
  }, [pathname])

  const context: PlanContext = { plan, planId, weeklyBudgetPln }

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4 pt-8 pb-16">
      <header className="space-y-2 rounded-xl bg-white p-5 text-center shadow-md">
        <h1 className="text-2xl font-bold tracking-tight text-brand-600">Twój plan</h1>
        <p className="text-slate-600">
          Kalorie: <strong>{plan.summary.dailyKcal} kcal</strong> | Koszt tygodniowy:{' '}
          <strong>{plan.summary.estimatedWeeklyCostPln} zł</strong>
        </p>
        <p className="text-sm text-slate-500">
          Białko: <strong>{plan.summary.proteinG} g</strong> | Węglowodany:{' '}
          <strong>{plan.summary.carbsG} g</strong> | Tłuszcze: <strong>{plan.summary.fatG} g</strong>
        </p>
        <Button variant="ghost" onClick={onReset}>
          Zacznij od nowa
        </Button>
      </header>

      <PlanNav />

      <div ref={contentRef} tabIndex={-1} className="space-y-4 focus:outline-none">
        <Outlet context={context} />
      </div>

      <Disclaimer />
    </main>
  )
}
