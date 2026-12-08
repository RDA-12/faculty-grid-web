import type { ProgramDegreeLevel } from '../programs/program.types'
import type { RankType } from '../rank/rank.types'

export type FacultyReport = {
  totalFaculties: number
  totalPrograms: number
  totalInternalLecturers: number
  totalStaff: number
}

type CoursesByCourseType = {
  mandatory: number
  elective: number
}

type CoursesByDeliveryType = {
  theory: number
  labwork: number
}

type FacultyCourseUsageItem = {
  id: string
  name: string
  count: number
}

type ProgramCourseUsageItem = {
  id: string
  name: string
  degreeLevel: ProgramDegreeLevel
  count: number
}

export type CourseReport = {
  totalCourses: number
  byCourseType: CoursesByCourseType
  byDeliveryType: CoursesByDeliveryType
  topFaculties: FacultyCourseUsageItem[]
  topPrograms: ProgramCourseUsageItem[]
}

type FunctionalTitleUsageItem = {
  id: string
  name: string
  count: number
}

export type FunctionalTitleReport = {
  totalFunctionalTitles: number
  topLecturerFunctionalTitles: FunctionalTitleUsageItem[]
  topStaffFunctionalTitles: FunctionalTitleUsageItem[]
}

type LecturersByEmploymentStatus = {
  asn: number
  military: number
  contract: number
}

type LecturersByAcademicDegree = {
  bachelor: number
  master: number
  doctorate: number
}

type FacultyLecturerUsageItem = {
  id: string
  name: string
  count: number
}

type ProgramLecturerUsageItem = {
  id: string
  name: string
  degreeLevel: ProgramDegreeLevel
  count: number
}

export type InternalLecturerReport = {
  total: number
  byEmploymentStatus: LecturersByEmploymentStatus
  byAcademicDegree: LecturersByAcademicDegree
  topFaculties: FacultyLecturerUsageItem[]
  topPrograms: ProgramLecturerUsageItem[]
}

export type GuestLecturerReport = {
  total: number
  byAcademicDegree: LecturersByAcademicDegree
}

type ProgramsByDegreeLevel = {
  bachelor: number
  master: number
  doctorate: number
}

export type ProgramReport = {
  totalPrograms: number
  programsByDegreeLevel: ProgramsByDegreeLevel
  totalCourses: number
  totalInternalLecturers: number
  totalProgramStaff: number
}

type RanksByType = {
  asn: number
  military: number
}

type RankUsageItem = {
  id: string
  name: string
  shortName: string
  type: RankType
  count: number
}

export type RankReport = {
  totalRanks: number
  ranksByType: RanksByType
  topLecturerRanks: RankUsageItem[]
  topStaffRanks: RankUsageItem[]
}
