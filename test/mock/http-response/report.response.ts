import {
  HTTPEndpointResponseMock,
  HTTPMethod,
  HTTPStatus,
  internalError,
  safeGetResponse,
} from './common.response'
import { ProgramDegreeLevel } from '../../../src/lib/programs/program.types'
import { RankType } from '../../../src/lib/rank/rank.types'
import type {
  CourseReport,
  FacultyReport,
  FunctionalTitleReport,
  GuestLecturerReport,
  InternalLecturerReport,
  ProgramReport,
  RankReport,
} from '../../../src/lib/reports/report.types'

type ReportEndpoint =
  | '/reports/faculties'
  | '/reports/programs'
  | '/reports/ranks'
  | '/reports/functional-titles'
  | '/reports/lecturers/internal'
  | '/reports/lecturers/guest'
  | '/reports/courses'

type ReportData =
  | FacultyReport
  | ProgramReport
  | RankReport
  | FunctionalTitleReport
  | InternalLecturerReport
  | GuestLecturerReport
  | CourseReport

const unauthorizedError = {
  status: 401,
  error: {
    title: 'Provided credential is invalid',
    detail: 'Email/password/both is invalid. Please check again',
  },
}

const reportResponse: HTTPEndpointResponseMock<ReportEndpoint, ReportData> = {
  '/reports/faculties': {
    GET: {
      200: {
        status: 200,
        data: {
          totalFaculties: 5,
          totalPrograms: 12,
          totalInternalLecturers: 48,
          totalStaff: 20,
        },
      },
      401: unauthorizedError,
      500: internalError,
    },
  },
  '/reports/programs': {
    GET: {
      200: {
        status: 200,
        data: {
          totalPrograms: 12,
          programsByDegreeLevel: {
            bachelor: 8,
            master: 3,
            doctorate: 1,
          },
          totalCourses: 120,
          totalInternalLecturers: 48,
          totalProgramStaff: 15,
        },
      },
      401: unauthorizedError,
      500: internalError,
    },
  },
  '/reports/ranks': {
    GET: {
      200: {
        status: 200,
        data: {
          totalRanks: 10,
          ranksByType: {
            asn: 6,
            military: 4,
          },
          topLecturerRanks: [
            {
              id: 'rank-1',
              name: 'Penata Muda',
              shortName: 'III/a',
              type: RankType.asn,
              count: 14,
            },
          ],
          topStaffRanks: [
            {
              id: 'rank-2',
              name: 'Pengatur',
              shortName: 'II/c',
              type: RankType.asn,
              count: 9,
            },
          ],
        },
      },
      401: unauthorizedError,
      500: internalError,
    },
  },
  '/reports/functional-titles': {
    GET: {
      200: {
        status: 200,
        data: {
          totalFunctionalTitles: 8,
          topLecturerFunctionalTitles: [
            {
              id: 'ft-1',
              name: 'Lektor',
              count: 18,
            },
          ],
          topStaffFunctionalTitles: [
            {
              id: 'ft-2',
              name: 'Pranata Laboratorium',
              count: 6,
            },
          ],
        },
      },
      401: unauthorizedError,
      500: internalError,
    },
  },
  '/reports/lecturers/internal': {
    GET: {
      200: {
        status: 200,
        data: {
          total: 48,
          byEmploymentStatus: {
            asn: 30,
            military: 8,
            contract: 10,
          },
          byAcademicDegree: {
            bachelor: 4,
            master: 28,
            doctorate: 16,
          },
          topFaculties: [
            {
              id: 'faculty-1',
              name: 'Fakultas Teknik',
              count: 20,
            },
          ],
          topPrograms: [
            {
              id: 'program-1',
              name: 'Informatika',
              degreeLevel: ProgramDegreeLevel.bachelor,
              count: 12,
            },
          ],
        },
      },
      401: unauthorizedError,
      500: internalError,
    },
  },
  '/reports/lecturers/guest': {
    GET: {
      200: {
        status: 200,
        data: {
          total: 14,
          byAcademicDegree: {
            bachelor: 2,
            master: 7,
            doctorate: 5,
          },
        },
      },
      401: unauthorizedError,
      500: internalError,
    },
  },
  '/reports/courses': {
    GET: {
      200: {
        status: 200,
        data: {
          totalCourses: 120,
          byCourseType: {
            mandatory: 90,
            elective: 30,
          },
          byDeliveryType: {
            theory: 85,
            labwork: 35,
          },
          topFaculties: [
            {
              id: 'faculty-1',
              name: 'Fakultas Teknik',
              count: 50,
            },
          ],
          topPrograms: [
            {
              id: 'program-1',
              name: 'Informatika',
              degreeLevel: ProgramDegreeLevel.bachelor,
              count: 32,
            },
          ],
        },
      },
      401: unauthorizedError,
      500: internalError,
    },
  },
}

export function getReportResponse(
  endpoint: ReportEndpoint,
  method: HTTPMethod,
  status: HTTPStatus,
) {
  return safeGetResponse(reportResponse, endpoint, method, status)
}
