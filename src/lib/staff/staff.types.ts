import type { AcademicDegree, EmploymentStatus } from '../utils'

/**
 * It can be university/faculty/program staff
 *
 * facultyId = null & programId = null means university staff
 * facultyId = not null & programId = null means faculty staff
 * facultyId = null & programId = not null means program staff
 *
 * facultyId and programId cannot have value at the same time
 */
export type Staff = {
  id: string
  name: string
  displayName: string
  facultyId: string | null
  programId: string | null
  employmentStatus: EmploymentStatus
  rankId: string | null
  functionalTitleId: string | null
  academicDegree: AcademicDegree
}
