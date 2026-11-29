import { AnimatePresence, motion } from 'framer-motion'
import { WorkspaceProvider, useWorkspace } from '@/context/WorkspaceContext'
import { AppShell } from '@/components/AppShell'
import { CommandPalette } from '@/components/CommandPalette'
import { PinDialog } from '@/components/PinDialog'
import { StudentSheet } from '@/components/StudentSheet'
import { ClassesPage } from '@/pages/ClassesPage'
import { LandingPage } from '@/pages/LandingPage'
import { OverviewPage } from '@/pages/OverviewPage'
import { StudentsPage } from '@/pages/StudentsPage'
import { TeachersPage } from '@/pages/TeachersPage'

function WorkspaceRouter() {
  const { view, loading, error, toastMessage } = useWorkspace()

  return (
    <>
      {error && (
        <div className="fixed bottom-4 left-4 z-50 rounded-xl border border-red-500/30 bg-[#141516] px-4 py-2.5 text-xs text-red-400 shadow-lg">
          {error}
        </div>
      )}

      {view === 'landing' ? (
        <LandingPage />
      ) : (
        <AppShell>
          {loading ? (
            <div className="space-y-4 py-6">
              <div className="h-8 w-48 animate-pulse rounded-lg bg-white/[0.05]" />
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-2xl border border-white/[0.06] bg-[#0F1011]"
                  />
                ))}
              </div>
            </div>
          ) : (
            <>
              {view === 'overview' && <OverviewPage />}
              {view === 'students' && <StudentsPage />}
              {view === 'classes' && <ClassesPage />}
              {view === 'teachers' && <TeachersPage />}
            </>
          )}
        </AppShell>
      )}

      <CommandPalette />
      <StudentSheet />
      <PinDialog />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-5 right-5 z-50 rounded-xl border border-white/[0.12] bg-[#141516]/95 px-3.5 py-2 font-mono text-xs text-[#F7F8F8] shadow-xl backdrop-blur-md"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export function App() {
  return (
    <WorkspaceProvider>
      <WorkspaceRouter />
    </WorkspaceProvider>
  )
}

export default App
