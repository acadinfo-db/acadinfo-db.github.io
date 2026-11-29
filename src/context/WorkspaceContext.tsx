import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type {
  AppView,
  Meta,
  SchoolCode,
  SchoolStats,
  Student,
  Teacher,
} from '@/types/acad'

const PIN_CODE = atob('MTMzNw==')

export interface StudentFilters {
  query: string
  status: 'all' | 'active' | 'archived'
  classNum: string
  section: string
  gender: string
}

interface WorkspaceContextValue {
  loading: boolean
  error: string | null
  students: Student[]
  teachers: Teacher[]
  meta: Meta | null
  view: AppView
  setView: (view: AppView) => void
  school: SchoolCode
  setSchool: (code: SchoolCode) => void
  schoolStudents: Student[]
  schoolTeachers: Teacher[]
  schoolStats: SchoolStats | null
  filters: StudentFilters
  setFilters: React.Dispatch<React.SetStateAction<StudentFilters>>
  navigateToStudents: (preset?: Partial<StudentFilters>) => void
  isAuthed: boolean
  unlockPin: (pin: string) => boolean
  requestPin: (onSuccess?: () => void) => void
  pinOpen: boolean
  setPinOpen: (open: boolean) => void
  cmdOpen: boolean
  setCmdOpen: (open: boolean) => void
  selectedStudent: Student | null
  setSelectedStudent: (s: Student | null) => void
  toastMessage: string | null
  copyText: (text: string, label?: string) => void
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [meta, setMeta] = useState<Meta | null>(null)

  const [view, setView] = useState<AppView>(() => {
    const hash = window.location.hash.replace('#', '') as AppView
    if (['landing', 'overview', 'students', 'classes', 'teachers'].includes(hash)) {
      return hash
    }
    return 'landing'
  })

  const [school, setSchoolState] = useState<SchoolCode>(() => {
    const saved = localStorage.getItem('acad-school')
    return saved === 'cygnus' ? 'cygnus' : 'dpshar'
  })

  const [filters, setFilters] = useState<StudentFilters>({
    query: '',
    status: 'all',
    classNum: '',
    section: '',
    gender: '',
  })

  const [isAuthed, setIsAuthed] = useState(
    () => sessionStorage.getItem('acad-auth') === '1',
  )
  const [pinOpen, setPinOpen] = useState(false)
  const [pendingPinAction, setPendingPinAction] = useState<(() => void) | null>(null)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    window.location.hash = view === 'landing' ? '' : view
  }, [view])

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as AppView
      if (['overview', 'students', 'classes', 'teachers'].includes(hash)) {
        setView(hash)
      } else if (!hash) {
        setView('landing')
      }
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function fetchAll() {
      try {
        const [sRes, tRes, mRes] = await Promise.all([
          fetch('data/students.json'),
          fetch('data/teachers.json'),
          fetch('data/meta.json'),
        ])
        if (!sRes.ok || !tRes.ok || !mRes.ok) {
          throw new Error('Failed to load workspace data')
        }
        const [sData, tData, mData] = await Promise.all([
          sRes.json(),
          tRes.json(),
          mRes.json(),
        ])
        if (!cancelled) {
          setStudents(sData)
          setTeachers(tData)
          setMeta(mData)
          setLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unknown load error')
          setLoading(false)
        }
      }
    }
    fetchAll()
    return () => {
      cancelled = true
    }
  }, [])

  const setSchool = useCallback((code: SchoolCode) => {
    setSchoolState(code)
    localStorage.setItem('acad-school', code)
    setFilters({ query: '', status: 'all', classNum: '', section: '', gender: '' })
  }, [])

  const navigateToStudents = useCallback((preset?: Partial<StudentFilters>) => {
    setFilters({
      query: '',
      status: 'all',
      classNum: '',
      section: '',
      gender: '',
      ...preset,
    })
    setView('students')
  }, [])

  const unlockPin = useCallback(
    (pin: string) => {
      if (pin === PIN_CODE) {
        sessionStorage.setItem('acad-auth', '1')
        setIsAuthed(true)
        setPinOpen(false)
        if (pendingPinAction) {
          const fn = pendingPinAction
          setPendingPinAction(null)
          fn()
        }
        return true
      }
      return false
    },
    [pendingPinAction],
  )

  const requestPin = useCallback(
    (onSuccess?: () => void) => {
      if (isAuthed) {
        onSuccess?.()
        return
      }
      setPendingPinAction(() => onSuccess || null)
      setPinOpen(true)
    },
    [isAuthed],
  )

  const copyText = useCallback((text: string, label?: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setToastMessage(label ? `Copied ${label}` : 'Copied to clipboard')
      setTimeout(() => {
        setToastMessage((cur) =>
          cur === (label ? `Copied ${label}` : 'Copied to clipboard') ? null : cur,
        )
      }, 1800)
    })
  }, [])

  const schoolStudents = useMemo(
    () => students.filter((s) => s.school === school),
    [students, school],
  )

  const schoolTeachers = useMemo(
    () => teachers.filter((t) => t.school === school),
    [teachers, school],
  )

  const schoolStats = useMemo(
    () => meta?.school_stats?.[school] || null,
    [meta, school],
  )

  return (
    <WorkspaceContext.Provider
      value={{
        loading,
        error,
        students,
        teachers,
        meta,
        view,
        setView,
        school,
        setSchool,
        schoolStudents,
        schoolTeachers,
        schoolStats,
        filters,
        setFilters,
        navigateToStudents,
        isAuthed,
        unlockPin,
        requestPin,
        pinOpen,
        setPinOpen,
        cmdOpen,
        setCmdOpen,
        selectedStudent,
        setSelectedStudent,
        toastMessage,
        copyText,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider')
  return ctx
}
