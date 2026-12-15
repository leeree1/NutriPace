import type { SurveyData } from '@/types'
import type {
  DayPlan,
  Ingredient,
  Meal,
  NutriPlan,
  ShoppingCategory,
  TrainingDay,
} from '@/types/plan'
import type { Intolerance } from '@/types/survey'
import { MOCK_PLAN } from './mockPlan'

/**
 * Tryb mock: bierze przykładowy MOCK_PLAN i dopasowuje go do ankiety, żeby tester
 * nie widział np. 3 dni treningu przy wyborze 5 albo twarogu przy „bez laktozy".
 * Dopasowanie: liczba dni treningowych, nietolerancje (jadłospis i lista zakupów)
 * oraz koszt tygodniowy liczony z listy zakupów.
 */

const DAY_NAMES = ['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela']

// Indeksy dni treningowych (0 = poniedziałek) dla danej liczby treningów w tygodniu.
const TRAINING_PATTERN: Record<number, number[]> = {
  0: [],
  1: [0],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 2, 3, 5],
  5: [0, 1, 3, 4, 5],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
}

const TRAINING_TITLES = [
  'Trening siłowy: całe ciało',
  'Trening siłowy: góra ciała',
  'Trening siłowy: dół ciała',
]

// Słowa kluczowe (małe litery) dopasowywane do NAZWY składnika. Kategorii nie sprawdzamy,
// bo np. „Mięso i ryby" pasowałaby do „ryb" i wykluczyłaby kurczaka (wyjątek: nabiał, niżej).
const EXCLUDED_KEYWORDS: Record<Intolerance, string[]> = {
  lactose: ['mleko', 'ser ', 'twaróg', 'jogurt', 'kefir', 'śmietan', 'masło', 'skyr', 'maślank'],
  gluten: ['chleb', 'bułk', 'makaron', 'mąk', 'tortill', 'kasza jęczm', 'kuskus', 'płatki owsiane', 'płatki pszenne'],
  nuts: ['orzech', 'migdał', 'nerkowc', 'pistacj'],
  peanuts: ['orzeszk', 'masło orzechowe', 'arachid'],
  eggs: ['jajk', 'jaj '],
  soy: ['soj', 'tofu', 'edamame', 'tempeh'],
  fish: ['ryb', 'łosoś', 'tuńczyk', 'dorsz', 'makrel', 'śledź'],
  shellfish: ['krewetk', 'małż', 'kalmar', 'owoce morza'],
}

// Napoje i produkty roślinne nie są nabiałem, mimo słowa „mleko".
const LACTOSE_SAFE = ['roślinn', 'kokosow', 'sojow', 'owsian', 'migdałow']

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const round = (n: number, digits = 2) => Math.round(n * 10 ** digits) / 10 ** digits

function buildExcludedKeywords(survey: SurveyData): { keyword: string; lactose: boolean }[] {
  const fromList = (survey.intolerances ?? []).flatMap((i) =>
    (EXCLUDED_KEYWORDS[i] ?? []).map((keyword) => ({ keyword, lactose: i === 'lactose' })),
  )
  const fromText = (survey.otherIntolerances ?? '')
    .split(/[,;\n]+/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length >= 3)
    .map((keyword) => ({ keyword, lactose: false }))
  return [...fromList, ...fromText]
}

function makeMatcher(excluded: { keyword: string; lactose: boolean }[]) {
  const hasLactose = excluded.some((e) => e.lactose)
  return (name: string, category: string): boolean => {
    const text = `${name.toLowerCase()} `
    const lactoseSafe = LACTOSE_SAFE.some((safe) => text.includes(safe))
    if (hasLactose && category.trim().toLowerCase() === 'nabiał' && !lactoseSafe) return true
    return excluded.some(({ keyword, lactose }) => {
      if (!text.includes(keyword)) return false
      return !(lactose && lactoseSafe)
    })
  }
}

const ing = (
  name: string,
  amount: number,
  unit: string,
  category: string,
  estimatedPricePln: number,
): Ingredient => ({ name, amount, unit, category, estimatedPricePln })

// Zamienniki posiłków z MOCK_PLAN: pierwszy bezpieczny dla ankiety zastępuje oryginał.
// Ostatni w każdej grupie nie ma żadnego z alergenów z listy ankiety.
const ALTERNATIVES: Record<string, Meal[]> = {
  Śniadanie: [
    {
      mealType: 'Śniadanie',
      name: 'Owsianka na napoju roślinnym z bananem',
      description: 'Płatki owsiane zalej napojem roślinnym i gotuj 5 minut. Dodaj pokrojonego banana.',
      ingredients: [
        ing('płatki owsiane', 80, 'g', 'Pieczywo i zboża', 0.8),
        ing('napój roślinny', 250, 'ml', 'Inne', 2.0),
        ing('banan', 1, 'szt.', 'Warzywa i owoce', 1.5),
      ],
      kcal: 430,
      proteinG: 14,
      carbsG: 72,
      fatG: 9,
    },
    {
      mealType: 'Śniadanie',
      name: 'Kasza jaglana z bananem',
      description: 'Kaszę jaglaną ugotuj na wodzie, dodaj pokrojonego banana i szczyptę cynamonu.',
      ingredients: [
        ing('kasza jaglana', 80, 'g', 'Pieczywo i zboża', 1.0),
        ing('banan', 1, 'szt.', 'Warzywa i owoce', 1.5),
        ing('cynamon', 2, 'g', 'Inne', 0.2),
      ],
      kcal: 400,
      proteinG: 10,
      carbsG: 78,
      fatG: 4,
    },
  ],
  Kolacja: [
    {
      mealType: 'Kolacja',
      name: 'Kanapki z hummusem',
      description: 'Chleb posmaruj hummusem, dodaj pokrojony pomidor.',
      ingredients: [
        ing('chleb razowy', 100, 'g', 'Pieczywo i zboża', 1.1),
        ing('hummus', 80, 'g', 'Inne', 3.0),
        ing('pomidor', 1, 'szt.', 'Warzywa i owoce', 1.3),
      ],
      kcal: 380,
      proteinG: 15,
      carbsG: 48,
      fatG: 14,
    },
    {
      mealType: 'Kolacja',
      name: 'Sałatka z kurczakiem i ryżem',
      description: 'Ugotowany ryż wymieszaj z pokrojonym kurczakiem, ogórkiem i oliwą.',
      ingredients: [
        ing('pierś z kurczaka', 100, 'g', 'Mięso i ryby', 3.7),
        ing('ryż', 80, 'g', 'Pieczywo i zboża', 0.7),
        ing('ogórek', 1, 'szt.', 'Warzywa i owoce', 1.4),
        ing('oliwa', 10, 'ml', 'Inne', 0.6),
      ],
      kcal: 420,
      proteinG: 32,
      carbsG: 45,
      fatG: 12,
    },
  ],
}

function filterDay(
  day: DayPlan,
  isExcluded: (name: string, category: string) => boolean,
): DayPlan {
  const isSafe = (meal: Meal) => !(meal.ingredients ?? []).some((i) => isExcluded(i.name, i.category))

  const meals = day.meals.flatMap((meal) => {
    const candidate = [meal, ...(ALTERNATIVES[meal.mealType] ?? [])].find(isSafe)
    return candidate ? [candidate] : []
  })

  return { ...day, meals, totalKcal: meals.reduce((sum, m) => sum + m.kcal, 0) }
}

// Lista zakupów liczona ze składników posiłków, więc jest zawsze zgodna z jadłospisem.
function buildShoppingList(days: DayPlan[]): ShoppingCategory[] {
  const merged = new Map<
    string,
    { name: string; unit: string; amount: number; price: number; category: string }
  >()

  for (const day of days) {
    for (const meal of day.meals) {
      for (const ing of meal.ingredients ?? []) {
        const name = ing.name.trim().toLowerCase()
        const unit = ing.unit.trim().toLowerCase()
        const key = `${name}|${unit}`
        const existing = merged.get(key)
        if (existing) {
          existing.amount += Number(ing.amount) || 0
          existing.price += Number(ing.estimatedPricePln) || 0
        } else {
          merged.set(key, {
            name,
            unit,
            amount: Number(ing.amount) || 0,
            price: Number(ing.estimatedPricePln) || 0,
            category: ing.category?.trim() || 'Inne',
          })
        }
      }
    }
  }

  const byCategory = new Map<string, ShoppingCategory['items']>()
  for (const item of merged.values()) {
    const items = byCategory.get(item.category) ?? []
    items.push({
      name: capitalize(item.name),
      amount: round(item.amount),
      unit: item.unit,
      estimatedPricePln: round(item.price),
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

function buildTrainingPlan(survey: SurveyData): TrainingDay[] {
  const template = MOCK_PLAN.trainingPlan.find((d) => !d.isRestDay && d.exercises.length > 0)
  const active = TRAINING_PATTERN[survey.trainingDaysPerWeek] ?? TRAINING_PATTERN[3]
  let trainingIndex = 0

  return DAY_NAMES.map((day, i): TrainingDay => {
    if (!active.includes(i) || !template) {
      return {
        day,
        title: 'Dzień odpoczynku',
        isRestDay: true,
        durationMin: 0,
        warmup: '',
        exercises: [],
      }
    }
    const title = TRAINING_TITLES[trainingIndex % TRAINING_TITLES.length]
    trainingIndex += 1
    return { ...template, day, title }
  })
}

export function buildMockPlan(survey: SurveyData): NutriPlan {
  const isExcluded = makeMatcher(buildExcludedKeywords(survey))

  const mealPlan = MOCK_PLAN.mealPlan.map((day, i) => ({
    ...filterDay(day, isExcluded),
    day: DAY_NAMES[i] ?? day.day,
  }))

  let shoppingList = buildShoppingList(mealPlan)

  // Gdy przykładowe posiłki nie mają składników, filtrujemy gotową listę z MOCK_PLAN.
  if (shoppingList.length === 0) {
    shoppingList = MOCK_PLAN.shoppingList
      .map((cat) => ({
        ...cat,
        items: cat.items.filter((item) => !isExcluded(item.name, cat.category)),
      }))
      .filter((cat) => cat.items.length > 0)
  }

  const totalCost = round(
    shoppingList.reduce(
      (sum, cat) => sum + cat.items.reduce((s, item) => s + item.estimatedPricePln, 0),
      0,
    ),
  )

  return {
    ...MOCK_PLAN,
    summary: { ...MOCK_PLAN.summary, estimatedWeeklyCostPln: totalCost },
    mealPlan,
    trainingPlan: buildTrainingPlan(survey),
    shoppingList,
  }
}