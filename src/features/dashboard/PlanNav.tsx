import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/cn'

const ITEMS = [
  { label: 'Dziś', to: '/dzis', section: '/dzis' },
  { label: 'Plan', to: '/plan/1', section: '/plan' },
  { label: 'Zakupy', to: '/zakupy', section: '/zakupy' },
]

/** Nawigacja między podstronami planu. Wygląda jak zakładki, ale każda ma własny adres. */
export function PlanNav() {
  const { pathname } = useLocation()

  return (
    <nav aria-label="Sekcje planu" className="grid grid-cols-3 gap-1 rounded-xl bg-slate-200 p-1">
      {ITEMS.map((item) => {
        // „Plan" jest aktywny na każdym /plan/:dzien, nie tylko na /plan/1
        const isActive = pathname === item.section || pathname.startsWith(`${item.section}/`)
        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex min-h-11 items-center justify-center rounded-lg px-2 text-sm font-semibold transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
              isActive ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900',
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
