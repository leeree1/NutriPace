import type { Exercise, TrainingDay } from '@/types/plan'
import type { Goal, HomeEquipment, SurveyData } from '@/types/survey'

/**
 * Trening do trybu mock. Ćwiczenia zależą od miejsca (siłownia / dom) i od sprzętu domowego,
 * a serie i powtórzenia od celu. Dni treningowe naprzemiennie dostają plan A i B.
 */

type Equipment = ReadonlySet<HomeEquipment>

const exercise = (name: string, sets: number, reps: string, notes = ''): Exercise => ({
  name,
  sets,
  reps,
  notes,
})

/** Serie i powtórzenia według celu: redukcja więcej powtórzeń, masa mniej i ciężej. */
const SCHEME: Record<Goal, { sets: number; reps: string }> = {
  cut: { sets: 3, reps: '12-15' },
  health: { sets: 3, reps: '8-12' },
  bulk: { sets: 4, reps: '6-10' },
}

const CORE_REPS = '30 s'

/** Wariant ruchu zależny od sprzętu: pierwsza pasująca opcja wygrywa, ostatnia jest bez sprzętu. */
interface Variant {
  needs: HomeEquipment[]
  name: string
  notes?: string
}

function choose(variants: Variant[], equipment: Equipment): Variant {
  const found = variants.find((v) => v.needs.every((item) => equipment.has(item)))
  return found ?? variants[variants.length - 1]
}

const HOME_MOVES = {
  squat: [
    { needs: ['kettlebell'], name: 'Przysiad z kettlebell (goblet)', notes: 'Ciężar przy klatce, plecy proste.' },
    { needs: ['dumbbells'], name: 'Przysiad z hantlą (goblet)', notes: 'Ciężar przy klatce, plecy proste.' },
    { needs: ['resistance_bands'], name: 'Przysiad z gumą oporową', notes: 'Guma pod stopami, kolana na zewnątrz.' },
    { needs: [], name: 'Przysiad z masą ciała', notes: 'Kolana na zewnątrz, pięty na podłodze.' },
  ],
  push: [
    { needs: ['dumbbells', 'bench'], name: 'Wyciskanie hantli na ławce' },
    { needs: ['dumbbells'], name: 'Wyciskanie hantli leżąc na podłodze' },
    { needs: ['resistance_bands'], name: 'Wyciskanie z gumą oporową' },
    { needs: [], name: 'Pompki', notes: 'Przy trudności opieraj się na kolanach.' },
  ],
  pull: [
    { needs: ['pullup_bar'], name: 'Podciąganie na drążku', notes: 'Jeśli nie dasz rady, rób powolne opuszczanie.' },
    { needs: ['dumbbells'], name: 'Wiosłowanie z hantlą', notes: 'Łopatki ściągnięte.' },
    { needs: ['kettlebell'], name: 'Wiosłowanie z kettlebell', notes: 'Łopatki ściągnięte.' },
    { needs: ['resistance_bands'], name: 'Wiosłowanie z gumą oporową', notes: 'Łopatki ściągnięte.' },
    { needs: [], name: 'Superman na podłodze', notes: 'Wytrzymaj chwilę w górze.' },
  ],
  hinge: [
    { needs: ['kettlebell'], name: 'Swing z kettlebell', notes: 'Ruch z bioder, nie z rąk.' },
    { needs: ['dumbbells'], name: 'Martwy ciąg rumuński z hantlami', notes: 'Plecy proste, biodra do tyłu.' },
    { needs: ['resistance_bands'], name: 'Good morning z gumą oporową', notes: 'Plecy proste, biodra do tyłu.' },
    { needs: [], name: 'Mostek biodrowy', notes: 'Na górze napnij pośladki.' },
  ],
  lunge: [
    { needs: ['dumbbells'], name: 'Wykroki z hantlami' },
    { needs: ['kettlebell'], name: 'Wykroki z kettlebell' },
    { needs: [], name: 'Wykroki z masą ciała' },
  ],
  overhead: [
    { needs: ['dumbbells'], name: 'Wyciskanie hantli nad głowę' },
    { needs: ['kettlebell'], name: 'Wyciskanie kettlebell nad głowę' },
    { needs: ['resistance_bands'], name: 'Wyciskanie gumy nad głowę' },
    { needs: [], name: 'Pompki pike', notes: 'Biodra wysoko, głowa między rękami.' },
  ],
} satisfies Record<string, Variant[]>

/** Dwa plany domowe, A i B; ćwiczenia dobierane do sprzętu. */
function homeSession(letter: 'A' | 'B', equipment: Equipment, goal: Goal) {
  const { sets, reps } = SCHEME[goal]
  const move = (variants: Variant[]) => {
    const v = choose(variants, equipment)
    return exercise(v.name, sets, reps, v.notes)
  }

  if (letter === 'A') {
    return {
      title: 'Trening w domu: A (góra ciała i przysiad)',
      exercises: [
        move(HOME_MOVES.squat),
        move(HOME_MOVES.push),
        move(HOME_MOVES.pull),
        exercise('Plank', sets, CORE_REPS),
      ],
    }
  }
  return {
    title: 'Trening w domu: B (tył ciała, nogi i barki)',
    exercises: [
      move(HOME_MOVES.hinge),
      move(HOME_MOVES.lunge),
      move(HOME_MOVES.overhead),
      exercise('Unoszenie nóg leżąc', sets, reps),
    ],
  }
}

/** Plany siłowniowe, A i B: pełny sprzęt, więc ćwiczenia ze sztangą i na maszynach. */
function gymSession(letter: 'A' | 'B', goal: Goal) {
  const { sets, reps } = SCHEME[goal]
  if (letter === 'A') {
    return {
      title: 'Trening na siłowni: A (nogi, klatka i plecy)',
      exercises: [
        exercise('Przysiad ze sztangą', sets, reps, 'Plecy proste, kolana na zewnątrz.'),
        exercise('Wyciskanie sztangi na ławce płaskiej', sets, reps),
        exercise('Wiosłowanie sztangą w opadzie', sets, reps, 'Łopatki ściągnięte.'),
        exercise('Wyciskanie żołnierskie', sets, reps),
        exercise('Plank', sets, CORE_REPS),
      ],
    }
  }
  return {
    title: 'Trening na siłowni: B (tył ciała, plecy i ramiona)',
    exercises: [
      exercise('Martwy ciąg rumuński', sets, reps, 'Plecy proste, biodra do tyłu.'),
      exercise('Ściąganie drążka wyciągu górnego', sets, reps),
      exercise('Wyciskanie hantli na ławce skośnej', sets, reps),
      exercise('Wykroki z hantlami', sets, reps),
      exercise('Uginanie ramion z hantlami', sets, reps),
    ],
  }
}

/**
 * Dzień treningowy dla ankiety. `sessionIndex` to numer treningu w tygodniu (0, 1, 2…),
 * od niego zależy, czy dzień dostaje plan A czy B.
 */
export function trainingDay(day: string, sessionIndex: number, survey: SurveyData): TrainingDay {
  const letter = sessionIndex % 2 === 0 ? 'A' : 'B'
  const isGym = survey.trainingPlace === 'gym'
  const session = isGym
    ? gymSession(letter, survey.goal)
    : homeSession(letter, new Set(survey.homeEquipment ?? []), survey.goal)

  return {
    day,
    title: session.title,
    isRestDay: false,
    durationMin: isGym ? 60 : 40,
    warmup: isGym
      ? '5 minut na bieżni lub rowerku, potem lekka seria pierwszego ćwiczenia.'
      : '5 minut marszu w miejscu, krążenia ramion i bioder.',
    exercises: session.exercises,
  }
}

export const restDay = (day: string): TrainingDay => ({
  day,
  title: 'Dzień odpoczynku',
  isRestDay: true,
  durationMin: 0,
  warmup: '',
  exercises: [],
})
