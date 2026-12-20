import { useOutletContext } from 'react-router-dom'
import type { NutriPlan } from '@/types/plan'

/** Dane planu przekazywane z layoutu (`Dashboard`) do podstron: /dzis, /plan/:dzien i /zakupy. */
export interface PlanContext {
  plan: NutriPlan
  planId: string
  weeklyBudgetPln?: number
}

export const usePlan = () => useOutletContext<PlanContext>()
