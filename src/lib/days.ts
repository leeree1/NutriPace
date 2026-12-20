/**
 * Indeks dzisiejszego dnia w planie. Plan zaczyna się w poniedziałek (0) i kończy w niedzielę (6),
 * a `Date.getDay()` liczy od niedzieli (0), więc przesuwamy wynik o jeden.
 */
export function todayIndex(dayCount: number, date: Date = new Date()): number {
  const mondayFirst = (date.getDay() + 6) % 7
  return Math.min(mondayFirst, Math.max(dayCount - 1, 0))
}

/** Numer dnia z adresu (`/plan/3`) na indeks w planie; `null`, gdy to nie liczba z zakresu 1..dayCount. */
export function parseDayParam(param: string | undefined, dayCount: number): number | null {
  if (!param || !/^\d+$/.test(param)) return null
  const number = Number(param)
  return number >= 1 && number <= dayCount ? number - 1 : null
}
