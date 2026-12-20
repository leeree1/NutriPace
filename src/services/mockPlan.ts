import type {
  DayPlan,
  Ingredient,
  NutriPlan,
  ShoppingCategory,
  TrainingDay,
} from '@/types/plan'
import type { SurveyData } from '@/types/survey'
import { buildExclusions } from '../../api/_exclusions'
import { mealsForDay } from './mockMeals'
import { restDay, trainingDay } from './mockTraining'

/**
 * Przykładowy plan do pracy nad UI bez backendu i bez kosztów OpenAI
 * (włączany przez VITE_USE_MOCK=true). Plan reaguje na ankietę:
 * - jadłospis zmienia się z dnia na dzień (rotacja posiłków, mockMeals.ts), pomija posiłki
 *   z nietolerancjami z listy, a porcje zależą od celu (redukcja < zdrowie < masa),
 * - trening zależy od liczby dni, miejsca (siłownia / dom) i sprzętu domowego (mockTraining.ts).
 * Lista zakupów jest liczona z przepisów tak jak na serwerze: sumowanie po nazwie
 * i jednostce, grupowanie po kategorii. Wolny tekst „inne nietolerancje" (np. „ryż") też jest
 * uwzględniany, tym samym dopasowaniem słów co na serwerze (api/_exclusions.ts).
 */

const DAY_NAMES = [
  'Poniedziałek',
  'Wtorek',
  'Środa',
  'Czwartek',
  'Piątek',
  'Sobota',
  'Niedziela',
]

/** Indeksy dni treningowych (0 = poniedziałek) dla zadanej liczby treningów w tygodniu. */
const TRAINING_PATTERN: Record<number, number[]> = {
  0: [],
  1: [0],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
}

function buildShoppingList(days: DayPlan[]): ShoppingCategory[] {
  const merged = new Map<string, Ingredient>()

  for (const day of days) {
    for (const meal of day.meals) {
      for (const item of meal.ingredients) {
        const key = `${item.name}|${item.unit}`
        const existing = merged.get(key)
        merged.set(
          key,
          existing
            ? {
                ...existing,
                amount: existing.amount + item.amount,
                estimatedPricePln: existing.estimatedPricePln + item.estimatedPricePln,
              }
            : { ...item },
        )
      }
    }
  }

  const byCategory = new Map<string, ShoppingCategory['items']>()
  for (const item of merged.values()) {
    const items = byCategory.get(item.category) ?? []
    items.push({
      name: item.name.charAt(0).toUpperCase() + item.name.slice(1),
      amount: Math.round(item.amount * 100) / 100,
      unit: item.unit,
      estimatedPricePln: Math.round(item.estimatedPricePln * 100) / 100,
    })
    byCategory.set(item.category, items)
  }

  return [...byCategory.entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'pl'))
    .map(([category, items]) => ({
      category,
      items: items.sort((a, b) => a.name.localeCompare(b.name, 'pl')),
    }))
}

const average = (values: number[]) =>
  Math.round(values.reduce((total, value) => total + value, 0) / values.length)

/** Przykładowy plan dopasowany do ankiety: cel, nietolerancje, dni treningowe, miejsce i sprzęt. */
export function buildMockPlan(survey: SurveyData): NutriPlan {
  const intolerances = survey.intolerances ?? []
  const exclusions = buildExclusions(intolerances, survey.otherIntolerances)

  const mealPlan: DayPlan[] = DAY_NAMES.map((day, i) => {
    const meals = mealsForDay(i, intolerances, survey.goal, exclusions)
    return { day, totalKcal: meals.reduce((total, meal) => total + meal.kcal, 0), meals }
  })

  const active = new Set(TRAINING_PATTERN[survey.trainingDaysPerWeek] ?? TRAINING_PATTERN[3])
  let sessionIndex = 0
  const trainingPlan: TrainingDay[] = DAY_NAMES.map((day, i) =>
    active.has(i) ? trainingDay(day, sessionIndex++, survey) : restDay(day),
  )

  const shoppingList = buildShoppingList(mealPlan)
  const dayTotal = (pick: (meal: DayPlan['meals'][number]) => number) =>
    mealPlan.map((day) => day.meals.reduce((total, meal) => total + pick(meal), 0))

  return {
    summary: {
      dailyKcal: average(mealPlan.map((day) => day.totalKcal)),
      proteinG: average(dayTotal((meal) => meal.proteinG)),
      carbsG: average(dayTotal((meal) => meal.carbsG)),
      fatG: average(dayTotal((meal) => meal.fatG)),
      estimatedWeeklyCostPln: Math.round(
        shoppingList.reduce(
          (total, cat) => total + cat.items.reduce((s, item) => s + item.estimatedPricePln, 0),
          0,
        ),
      ),
    },
    mealPlan,
    trainingPlan,
    shoppingList,
  }
}
