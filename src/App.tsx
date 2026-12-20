import { useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { Disclaimer } from '@/components/Disclaimer'
import { Button } from '@/components/ui/Button'
import { SurveyForm } from '@/features/survey'
import PlanGenerator from '@/components/PlanGenerator'
import type { SurveyData } from '@/types'
import type { NutriPlan } from '@/types/plan'
import { usePlanGeneration } from '@/services/usePlanGeneration'
import {
  clearAll,
  clearPlan,
  loadPlan,
  loadSurvey,
  savePlan,
  saveSurvey,
  type StoredPlan,
} from '@/lib/storage'
import { Dashboard, DayPage, ShoppingPage, TodayPage } from '@/features/dashboard'

export default function App() {
  const navigate = useNavigate()

  // Ankieta i plan przeżywają odświeżenie strony (localStorage).
  const [survey, setSurvey] = useState<SurveyData | null>(loadSurvey)
  const [stored, setStored] = useState<StoredPlan | null>(loadPlan)
  const { status, error, generate, cancel } = usePlanGeneration()

  const startGeneration = (data: SurveyData) =>
    generate(data, (generated: NutriPlan) => {
      const next = { id: crypto.randomUUID(), plan: generated }
      savePlan(next)
      setStored(next)
    })

  // Ostatni krok ankiety od razu uruchamia generowanie i przechodzi na /generowanie.
  const handleSurveyComplete = (data: SurveyData) => {
    clearPlan()
    setStored(null)
    saveSurvey(data)
    setSurvey(data)
    navigate('/generowanie')
    void startGeneration(data)
  }

  const resetAll = () => {
    cancel()
    clearAll()
    setStored(null)
    setSurvey(null)
    navigate('/ankieta')
  }

  // Strona startowa zależy od tego, na jakim etapie jest użytkownik.
  const home = stored ? '/dzis' : survey ? '/generowanie' : '/ankieta'

  return (
    <Routes>
      <Route path="/" element={<Navigate to={home} replace />} />

      <Route path="/ankieta" element={<SurveyForm onComplete={handleSurveyComplete} />} />

      <Route
        path="/generowanie"
        element={
          // gotowy plan od razu przenosi na /dzis, a bez ankiety nie ma czego generować
          stored ? (
            <Navigate to="/dzis" replace />
          ) : survey ? (
            <main className="mx-auto max-w-xl space-y-4 p-4 pt-10">
              <h1 className="text-2xl font-bold tracking-tight">Twój plan</h1>

              <PlanGenerator
                status={status}
                errorMessage={error}
                onGenerate={() => void startGeneration(survey)}
                onCancel={cancel}
              />

              <Disclaimer />
              {status !== 'loading' && (
                <Button variant="ghost" onClick={resetAll}>
                  Wypełnij ankietę ponownie
                </Button>
              )}
            </main>
          ) : (
            <Navigate to="/ankieta" replace />
          )
        }
      />

      {/* Podstrony planu: bez planu przekierowanie na stronę startową */}
      <Route
        element={
          stored ? (
            <Dashboard
              plan={stored.plan}
              planId={stored.id}
              weeklyBudgetPln={survey?.weeklyBudgetPln}
              onReset={resetAll}
            />
          ) : (
            <Navigate to={home} replace />
          )
        }
      >
        <Route path="/dzis" element={<TodayPage />} />
        <Route path="/plan/:dzien" element={<DayPage />} />
        <Route path="/zakupy" element={<ShoppingPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
