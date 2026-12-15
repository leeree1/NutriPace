import { useEffect, useState } from 'react'
import type { ShoppingCategory, ShoppingItem } from '@/types/plan'
import { loadChecked, saveChecked } from '@/lib/storage'

interface ShoppingListViewProps {
  shoppingList: ShoppingCategory[]
  totalBudget?: number
  /** Odhaczenia są zapisywane dla konkretnego planu. */
  planId: string
}

const pln = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' })

// Klucz zawiera kategorię i jednostkę, żeby różne pozycje o tej samej nazwie się nie zlewały.
const itemKey = (category: string, item: ShoppingItem) => `${category}:${item.name}:${item.unit}`

const priceOf = (item: ShoppingItem) => Number(item.estimatedPricePln) || 0

/**
 * Wrapper z `key={planId}`: przy innym planie stan odhaczeń jest tworzony od nowa,
 * więc odhaczenia jednego planu nigdy nie zapiszą się pod drugim.
 */
export function ShoppingListView(props: ShoppingListViewProps) {
  return <ShoppingListContent key={props.planId} {...props} />
}

function ShoppingListContent({ shoppingList, totalBudget, planId }: ShoppingListViewProps) {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() =>
    loadChecked(planId),
  )

  useEffect(() => {
    saveChecked(planId, checkedItems)
  }, [planId, checkedItems])

  const toggleItem = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const safeList = Array.isArray(shoppingList) ? shoppingList : []

  const entries = safeList.flatMap((cat) =>
    (cat.items || []).map((item) => ({ key: itemKey(cat.category, item), price: priceOf(item) })),
  )

  // Liczymy w groszach, żeby uniknąć błędów zaokrągleń przy porównaniu z budżetem.
  const totalCents = entries.reduce((sum, e) => sum + Math.round(e.price * 100), 0)
  const remainingCents = entries.reduce(
    (sum, e) => (checkedItems[e.key] ? sum : sum + Math.round(e.price * 100)),
    0,
  )
  const checkedCount = entries.filter((e) => checkedItems[e.key]).length

  const hasBudget = totalBudget !== undefined && totalBudget > 0
  const budgetCents = hasBudget ? Math.round(totalBudget * 100) : 0
  const ratio = hasBudget && budgetCents > 0 ? totalCents / budgetCents : 0
  const isOver = hasBudget && totalCents > budgetCents
  const isNear = hasBudget && !isOver && ratio >= 0.9

  const statusColor = isOver ? 'text-red-600' : isNear ? 'text-amber-600' : 'text-brand-700'
  const barColor = isOver ? 'bg-red-500' : isNear ? 'bg-amber-500' : 'bg-brand-600'

  return (
    <div className="mx-auto max-w-4xl space-y-6 rounded-xl bg-white p-4 shadow-md sm:p-6">
      <div className="space-y-3 border-b pb-4">
        <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
          <h2 className="text-2xl font-bold text-slate-800">🛒 Lista Zakupów</h2>
          {entries.length > 0 && (
            <p className="text-sm text-slate-500">
              Kupione: {checkedCount} z {entries.length}
            </p>
          )}
        </div>

        {totalCents > 0 && (
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-700">
              Szacowany koszt: {pln.format(totalCents / 100)}
              {hasBudget && (
                <span className="font-normal text-slate-500">
                  {' '}
                  · Twój budżet: {pln.format(budgetCents / 100)}
                </span>
              )}
            </p>

            {hasBudget && (
              <>
                <div
                  className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
                  aria-hidden="true"
                >
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${Math.min(ratio * 100, 100)}%` }}
                  />
                </div>
                <p role="status" className={`text-sm font-semibold ${statusColor}`}>
                  {isOver
                    ? `Przekraczasz budżet o ${pln.format((totalCents - budgetCents) / 100)}`
                    : isNear
                      ? `Prawie cały budżet (zostaje ${pln.format((budgetCents - totalCents) / 100)})`
                      : `Mieścisz się w budżecie (zostaje ${pln.format((budgetCents - totalCents) / 100)})`}
                </p>
              </>
            )}

            {checkedCount > 0 && checkedCount < entries.length && (
              <p className="text-xs text-slate-500">
                Do kupienia jeszcze za ok. {pln.format(remainingCents / 100)}
              </p>
            )}
            <p className="text-xs text-slate-400">
              Ceny są szacunkowe i dotyczą ilości użytych w przepisach, a nie całych opakowań.
            </p>
          </div>
        )}
      </div>

      {safeList.length > 0 ? (
        <div className="space-y-6">
          {safeList.map((cat) => (
            <div key={cat.category} className="rounded-lg border bg-slate-50 p-3 sm:p-4">
              <h3 className="mb-3 text-lg font-semibold text-brand-700">{cat.category}</h3>
              <ul className="space-y-2">
                {(cat.items || []).map((item) => {
                  const key = itemKey(cat.category, item)
                  const isChecked = !!checkedItems[key]
                  const price = priceOf(item)

                  return (
                    <li key={key}>
                      <label
                        className={`flex cursor-pointer flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded p-3 transition-colors ${
                          isChecked
                            ? 'bg-brand-50 text-slate-400 line-through'
                            : 'bg-white text-slate-700 shadow-sm hover:bg-slate-100'
                        }`}
                      >
                        <span className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleItem(key)}
                            className="h-4 w-4 cursor-pointer rounded text-brand-600 focus:ring-brand-500"
                          />
                          <span className="font-medium">{item.name}</span>
                        </span>
                        <span className="text-right text-sm text-slate-500">
                          {item.amount ? (
                            <span>
                              {item.amount} {item.unit}
                            </span>
                          ) : null}
                          {price > 0 ? <span className="ml-3">{pln.format(price)}</span> : null}
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-slate-500">Brak wygenerowanej listy zakupów.</p>
      )}
    </div>
  )
}