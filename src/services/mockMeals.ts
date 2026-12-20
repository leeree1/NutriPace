import type { Ingredient, Meal } from '@/types/plan'
import type { Goal, Intolerance } from '@/types/survey'
import { findViolations, type Exclusion } from '../../api/_exclusions'

/**
 * Posiłki do trybu mock. Każda pula (śniadania, obiady, kolacje) ma kilka opcji,
 * a plan bierze je po kolei, żeby kolejne dni się różniły. Opcje z alergenem użytkownika
 * są pomijane, a w każdej puli jest co najmniej jedna opcja bez żadnego alergenu.
 */

const ing = (
  name: string,
  amount: number,
  unit: string,
  category: string,
  estimatedPricePln: number,
): Ingredient => ({ name, amount, unit, category, estimatedPricePln })

/** Posiłek razem z alergenami, które zawiera. */
interface MealOption {
  meal: Meal
  allergens: Intolerance[]
}

const option = (meal: Meal, allergens: Intolerance[] = []): MealOption => ({ meal, allergens })

const BREAKFASTS: MealOption[] = [
  option(
    {
      mealType: 'Śniadanie',
      name: 'Owsianka z bananem',
      description: 'Płatki owsiane zalej mlekiem i gotuj 5 minut. Dodaj pokrojonego banana.',
      ingredients: [
        ing('płatki owsiane', 80, 'g', 'Pieczywo i zboża', 0.8),
        ing('mleko', 250, 'ml', 'Nabiał', 1.2),
        ing('banan', 1, 'szt.', 'Warzywa i owoce', 1.5),
      ],
      kcal: 450,
      proteinG: 18,
      carbsG: 70,
      fatG: 10,
    },
    ['gluten', 'lactose'],
  ),
  option(
    {
      mealType: 'Śniadanie',
      name: 'Jajecznica z papryką',
      description: 'Paprykę podsmaż na oliwie, wbij jajka i smaż, aż się zetną.',
      ingredients: [
        ing('jajko', 3, 'szt.', 'Jajka', 2.1),
        ing('papryka', 100, 'g', 'Warzywa i owoce', 1.5),
        ing('oliwa', 10, 'ml', 'Inne', 0.6),
      ],
      kcal: 380,
      proteinG: 24,
      carbsG: 8,
      fatG: 28,
    },
    ['eggs'],
  ),
  option(
    {
      mealType: 'Śniadanie',
      name: 'Jogurt z owocami i granolą',
      description: 'Jogurt naturalny przełóż do miseczki, dodaj garść jagód i granolę.',
      ingredients: [
        ing('jogurt naturalny', 250, 'g', 'Nabiał', 1.8),
        ing('jagody', 80, 'g', 'Warzywa i owoce', 3.2),
        ing('granola', 40, 'g', 'Pieczywo i zboża', 1.4),
      ],
      kcal: 400,
      proteinG: 20,
      carbsG: 55,
      fatG: 12,
    },
    ['lactose', 'gluten'],
  ),
  option({
    mealType: 'Śniadanie',
    name: 'Kasza jaglana z bananem',
    description: 'Kaszę jaglaną ugotuj na wodzie. Dodaj pokrojonego banana i szczyptę cynamonu.',
    ingredients: [
      ing('kasza jaglana', 80, 'g', 'Pieczywo i zboża', 0.9),
      ing('banan', 1, 'szt.', 'Warzywa i owoce', 1.5),
      ing('cynamon', 1, 'łyżeczka', 'Inne', 0.2),
    ],
    kcal: 420,
    proteinG: 12,
    carbsG: 80,
    fatG: 6,
  }),
  option({
    mealType: 'Śniadanie',
    name: 'Pudding chia z mango',
    description: 'Nasiona chia zalej napojem kokosowym i odstaw na noc. Rano dodaj pokrojone mango.',
    ingredients: [
      ing('nasiona chia', 40, 'g', 'Inne', 2.2),
      ing('napój kokosowy', 250, 'ml', 'Napoje', 2.5),
      ing('mango', 100, 'g', 'Warzywa i owoce', 2.9),
    ],
    kcal: 360,
    proteinG: 9,
    carbsG: 38,
    fatG: 18,
  }),
]

const LUNCHES: MealOption[] = [
  option({
    mealType: 'Obiad',
    name: 'Kurczak z ryżem i brokułem',
    description: 'Kurczaka usmaż na oliwie. Ryż ugotuj, brokuła zblanszuj i podawaj razem.',
    ingredients: [
      ing('pierś z kurczaka', 150, 'g', 'Mięso i ryby', 5.5),
      ing('ryż', 100, 'g', 'Pieczywo i zboża', 0.9),
      ing('brokuł', 150, 'g', 'Warzywa i owoce', 1.8),
      ing('oliwa', 10, 'ml', 'Inne', 0.6),
    ],
    kcal: 650,
    proteinG: 50,
    carbsG: 75,
    fatG: 15,
  }),
  option(
    {
      mealType: 'Obiad',
      name: 'Łosoś z ziemniakami i szpinakiem',
      description: 'Łososia upiecz 15 minut w 180°C. Ziemniaki ugotuj, szpinak podsmaż na oliwie.',
      ingredients: [
        ing('filet z łososia', 150, 'g', 'Mięso i ryby', 11.5),
        ing('ziemniak', 250, 'g', 'Warzywa i owoce', 1.2),
        ing('szpinak', 100, 'g', 'Warzywa i owoce', 2.4),
        ing('oliwa', 10, 'ml', 'Inne', 0.6),
      ],
      kcal: 640,
      proteinG: 40,
      carbsG: 50,
      fatG: 30,
    },
    ['fish'],
  ),
  option(
    {
      mealType: 'Obiad',
      name: 'Makaron z indykiem i warzywami',
      description: 'Makaron ugotuj al dente. Indyka i cukinię podsmaż, połącz z makaronem i passatą.',
      ingredients: [
        ing('makaron pełnoziarnisty', 90, 'g', 'Pieczywo i zboża', 1.3),
        ing('pierś z indyka', 150, 'g', 'Mięso i ryby', 6.0),
        ing('cukinia', 150, 'g', 'Warzywa i owoce', 1.6),
        ing('passata pomidorowa', 100, 'ml', 'Inne', 1.0),
      ],
      kcal: 620,
      proteinG: 48,
      carbsG: 72,
      fatG: 12,
    },
    ['gluten'],
  ),
  option(
    {
      mealType: 'Obiad',
      name: 'Tofu z warzywami i ryżem',
      description: 'Tofu pokrój i usmaż na złoto. Dodaj warzywa na patelnię i podawaj z ryżem.',
      ingredients: [
        ing('tofu', 180, 'g', 'Nabiał', 5.4),
        ing('ryż', 90, 'g', 'Pieczywo i zboża', 0.8),
        ing('marchew', 100, 'g', 'Warzywa i owoce', 0.6),
        ing('papryka', 100, 'g', 'Warzywa i owoce', 1.5),
      ],
      kcal: 560,
      proteinG: 32,
      carbsG: 70,
      fatG: 16,
    },
    ['soy'],
  ),
  option({
    mealType: 'Obiad',
    name: 'Curry z ciecierzycy z ryżem',
    description: 'Cebulę i ciecierzycę dusz z mlekiem kokosowym i curry. Podawaj z ugotowanym ryżem.',
    ingredients: [
      ing('ciecierzyca z puszki', 200, 'g', 'Inne', 3.2),
      ing('mleko kokosowe', 150, 'ml', 'Inne', 3.0),
      ing('ryż', 90, 'g', 'Pieczywo i zboża', 0.8),
      ing('cebula', 1, 'szt.', 'Warzywa i owoce', 0.8),
    ],
    kcal: 600,
    proteinG: 20,
    carbsG: 85,
    fatG: 18,
  }),
]

const DINNERS: MealOption[] = [
  option(
    {
      mealType: 'Kolacja',
      name: 'Kanapki z twarogiem',
      description: 'Chleb posmaruj twarogiem, dodaj pokrojony pomidor.',
      ingredients: [
        ing('chleb razowy', 100, 'g', 'Pieczywo i zboża', 1.1),
        ing('twaróg', 150, 'g', 'Nabiał', 2.4),
        ing('pomidor', 1, 'szt.', 'Warzywa i owoce', 1.3),
      ],
      kcal: 400,
      proteinG: 32,
      carbsG: 40,
      fatG: 12,
    },
    ['gluten', 'lactose'],
  ),
  option(
    {
      mealType: 'Kolacja',
      name: 'Sałatka z tuńczykiem',
      description: 'Sałatę, pomidora i ogórka pokrój, dodaj tuńczyka i skrop oliwą.',
      ingredients: [
        ing('tuńczyk w puszce', 120, 'g', 'Mięso i ryby', 6.5),
        ing('sałata', 80, 'g', 'Warzywa i owoce', 1.5),
        ing('pomidor', 1, 'szt.', 'Warzywa i owoce', 1.3),
        ing('oliwa', 10, 'ml', 'Inne', 0.6),
      ],
      kcal: 330,
      proteinG: 32,
      carbsG: 10,
      fatG: 18,
    },
    ['fish'],
  ),
  option({
    mealType: 'Kolacja',
    name: 'Krem z dyni z ryżem',
    description: 'Dynię ugotuj i zmiksuj z wodą i oliwą. Podawaj z ugotowanym ryżem.',
    ingredients: [
      ing('dynia', 300, 'g', 'Warzywa i owoce', 1.8),
      ing('ryż', 80, 'g', 'Pieczywo i zboża', 0.7),
      ing('oliwa', 10, 'ml', 'Inne', 0.6),
    ],
    kcal: 380,
    proteinG: 10,
    carbsG: 62,
    fatG: 11,
  }),
  option(
    {
      mealType: 'Kolacja',
      name: 'Omlet z warzywami',
      description: 'Jajka roztrzep, wylej na patelnię z pokrojoną papryką i szpinakiem.',
      ingredients: [
        ing('jajko', 3, 'szt.', 'Jajka', 2.1),
        ing('papryka', 80, 'g', 'Warzywa i owoce', 1.2),
        ing('szpinak', 50, 'g', 'Warzywa i owoce', 1.2),
      ],
      kcal: 320,
      proteinG: 22,
      carbsG: 8,
      fatG: 22,
    },
    ['eggs'],
  ),
  option({
    mealType: 'Kolacja',
    name: 'Sałatka z kurczakiem i komosą',
    description: 'Komosę ugotuj. Kurczaka usmaż, wymieszaj z komosą, ogórkiem i rukolą.',
    ingredients: [
      ing('pierś z kurczaka', 120, 'g', 'Mięso i ryby', 4.4),
      ing('komosa ryżowa', 70, 'g', 'Pieczywo i zboża', 2.1),
      ing('ogórek', 1, 'szt.', 'Warzywa i owoce', 1.4),
      ing('rukola', 40, 'g', 'Warzywa i owoce', 2.0),
    ],
    kcal: 420,
    proteinG: 36,
    carbsG: 38,
    fatG: 12,
  }),
]

/** Mnożnik porcji: redukcja zmniejsza kalorie, masa je zwiększa. */
export const GOAL_FACTOR: Record<Goal, number> = {
  cut: 0.85,
  health: 1,
  bulk: 1.15,
}

/** Czy posiłek (nazwa, opis, składniki) zawiera coś z wykluczeń, także z wolnego tekstu. */
const breaksExclusions = (meal: Meal, exclusions: Exclusion[]) =>
  findViolations([{ day: '', totalKcal: meal.kcal, meals: [meal] }], exclusions).length > 0

/**
 * Opcje bez alergenów z listy i bez słów z wolnego tekstu ankiety; kolejne dni biorą kolejne
 * opcje, więc plan się zmienia. Jeśli wolny tekst wyklucza wszystko, zostają opcje bez alergenów z listy.
 */
function pick(
  options: MealOption[],
  intolerances: Intolerance[],
  exclusions: Exclusion[],
  dayIndex: number,
): Meal {
  const listSafe = options.filter((o) => !o.allergens.some((a) => intolerances.includes(a)))
  const fullySafe = listSafe.filter((o) => !breaksExclusions(o.meal, exclusions))
  // Każda pula ma opcję bez alergenów z listy, ale na wszelki wypadek bierzemy ostatnią z listy.
  const pool = fullySafe.length > 0 ? fullySafe : listSafe.length > 0 ? listSafe : options.slice(-1)
  return pool[dayIndex % pool.length].meal
}

const round2 = (value: number) => Math.round(value * 100) / 100

/** Gramy i mililitry skalujemy co 5, sztuki i łyżki zaokrąglamy do całości (min. 1). */
function scaleAmount(amount: number, unit: string, factor: number): number {
  const scaled = amount * factor
  return unit === 'g' || unit === 'ml' ? Math.round(scaled / 5) * 5 : Math.max(1, Math.round(scaled))
}

function scaleMeal(meal: Meal, factor: number): Meal {
  if (factor === 1) return meal
  return {
    ...meal,
    kcal: Math.round(meal.kcal * factor),
    proteinG: Math.round(meal.proteinG * factor),
    carbsG: Math.round(meal.carbsG * factor),
    fatG: Math.round(meal.fatG * factor),
    ingredients: meal.ingredients.map((item) => {
      const amount = scaleAmount(item.amount, item.unit, factor)
      return {
        ...item,
        amount,
        estimatedPricePln: round2(item.estimatedPricePln * (amount / item.amount)),
      }
    }),
  }
}

/** Śniadanie, obiad i kolacja na dany dzień (0 = poniedziałek), z porcjami dla celu. */
export function mealsForDay(
  dayIndex: number,
  intolerances: Intolerance[],
  goal: Goal,
  exclusions: Exclusion[] = [],
): Meal[] {
  const factor = GOAL_FACTOR[goal] ?? 1
  return [
    pick(BREAKFASTS, intolerances, exclusions, dayIndex),
    pick(LUNCHES, intolerances, exclusions, dayIndex),
    // Kolacja jest przesunięta o jeden dzień, żeby pary obiad + kolacja się nie powtarzały.
    pick(DINNERS, intolerances, exclusions, dayIndex + 1),
  ].map((meal) => scaleMeal(meal, factor))
}
