import type { AcademicDegree, EmploymentStatus } from '../utils'

/**
 * Lecturer affiliation type: internal belongs to a program, guest has no affiliation
 */
export enum LecturerType {
  internal = 'internal',
  guest = 'guest',
}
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
  /** Null when the type is guest */
  programId: string | null
  /** Null when the type is guest */
  employmentStatus: EmploymentStatus | null
  /**
   * Required when status is asn/military
   */
  rankId: string | null
  functionalTitleId: string | null
  academicDegree: AcademicDegree
  type: LecturerType
}
