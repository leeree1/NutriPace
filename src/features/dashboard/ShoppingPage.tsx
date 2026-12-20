import { ShoppingListView } from '@/components/ShoppingListView'
import { usePlan } from './usePlan'

/** /zakupy: lista zakupów z porównaniem do budżetu. */
export function ShoppingPage() {
  const { plan, planId, weeklyBudgetPln } = usePlan()

  return (
    <ShoppingListView
      shoppingList={plan.shoppingList}
      totalBudget={weeklyBudgetPln}
      planId={planId}
    />
  )
}
