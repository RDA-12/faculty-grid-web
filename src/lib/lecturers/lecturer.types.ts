import type { AcademicDegree, EmploymentStatus } from '../utils'

export type Lecturer = {
  id: string
  /** Name of the lecturer */
  name: string
  /**
   * Name of the lecturer with degree
   *
   * e.g. Dr. Budi Santoso, M.T.
   */
  displayName: string
  programId: string
  employmentStatus: EmploymentStatus
  /**
   * Required when status is asn/military
   */
  rankId: string | null
  functionalTitleId: string | null
  academicDegree: AcademicDegree
}
