export type SchoolCode = 'dpshar' | 'cygnus'

export type StudentStatus =
  | 'active'
  | 'archived'
  | 'password_changed'
  | 'unreachable'
  | 'removed'

export interface Student {
  student_id: number
  username: string
  first_name: string | null
  last_name: string | null
  display_name: string
  email: string | null
  phone_number: string | null
  gender: 'male' | 'female' | 'prefer_not_to_say' | 'not_set' | string
  school_id: number
  school_name: string
  class_code: string
  section_name: string
  section_id: number
  gems: number
  coins: number
  student_refer_code: string | null
  class_num: number | null
  section_letter: string | null
  school: SchoolCode | string
  status?: StudentStatus
  first_seen?: string
  last_seen?: string
  consecutive_failures?: number
  curr_league_name?: string | null
  curr_tier_num?: number | null
  prev_league_name?: string | null
  prev_league_student_pos?: number | null
  plan_name?: string | null
  plan_expired?: number | boolean | null
  ally_queries_used?: number | null
  revision_tests_used?: number | null
  clicker_points?: number | null
  is_verified?: number | boolean | null
  subjects?: string | null
  total_earned_coins?: number | null
  badges_earned?: number | null
}

export interface TeacherClass {
  class_id: number
  class_name: string
  student_count: number
}

export interface Teacher {
  username: string
  password: string | null
  password_found: boolean
  name: string
  school: SchoolCode | string
  profile?: {
    teacher_id?: number
    school_name?: string
    school_code?: string
  }
  classes?: {
    total_class_count?: number
    classes?: TeacherClass[]
  }
}

export interface SchoolStats {
  total_students: number
  active_students?: number
  archived_students?: number
  class_counts: Record<string, number>
  section_counts: Record<string, number>
  gender_counts: Record<string, number>
  students_with_phone: number
  students_with_email: number
  gems_total: number
  gems_avg: number
  gems_max: number
  coins_total: number
  coins_avg: number
  coins_max: number
  zero_gems_count: number
  total_teachers_found: number
  total_teachers_cracked: number
  total_teachers_locked: number
}

export interface Meta {
  last_updated: string
  total_students: number
  active_students?: number
  archived_students?: number
  total_sections: number
  total_teachers_found: number
  total_teachers_cracked: number
  total_teachers_in_list: number
  gems_total: number
  gems_avg: number
  gems_max: number
  coins_total: number
  coins_avg: number
  coins_max: number
  zero_gems_count: number
  students_with_phone: number
  students_with_email: number
  schools: Array<{ name: string; code: SchoolCode | string; count: number }>
  school_stats: Record<string, SchoolStats>
}

export type AppView = 'landing' | 'overview' | 'students' | 'classes' | 'teachers'
