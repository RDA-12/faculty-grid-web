export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import LecturersList from '@/components/lecturers/lecturers-list'
import { InternalLecturersListSummary } from '@/components/lecturers/lecturers-list-summary'
import LecturersSearchBar from '@/components/lecturers/lecturers-search-bar'
import httpClient from '@/lib/common/http-client/http-client.server'
import { getSessionData } from '@/lib/common/user-session'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import { LecturerType } from '@/lib/lecturers/lecturer.types'
import { getLecturersQuery } from '@/lib/lecturers/lecturers.query'
import { getInternalLecturerReportQuery } from '@/lib/reports/reports.query'
import { connection } from 'next/server'

export default async function LecturersPage(
  props: PageProps<'/dashboard/lecturers'>,
) {
  await connection()
  const searchParams = (await props.searchParams) as Record<
    string,
    string | undefined
  >
  const employmentStatusParam = searchParams['employmentStatus']
  const employmentStatus = Object.values(EmploymentStatus).includes(
    employmentStatusParam as EmploymentStatus,
  )
    ? (employmentStatusParam as EmploymentStatus)
    : undefined
  const academicDegreeParam = searchParams['academicDegree']
  const academicDegree = Object.values(AcademicDegree).includes(
    academicDegreeParam as AcademicDegree,
  )
    ? (academicDegreeParam as AcademicDegree)
    : undefined
  const { scope } = await getSessionData()
  const params = {
    search: searchParams['search'] ?? undefined,
    type: LecturerType.internal,
    programId:
      scope?.type === 'program'
        ? scope.programId
        : (searchParams['programId'] ?? undefined),
    employmentStatus,
    academicDegree,
    rankId: searchParams['rankId'] ?? undefined,
    functionalTitleId: searchParams['functionalTitleId'] ?? undefined,
    page: searchParams['page'] ? Number(searchParams['page']) : undefined,
    pageSize: searchParams['pageSize']
      ? Number(searchParams['pageSize'])
      : undefined,
  }
  const result = await getLecturersQuery(httpClient, params)
  const reportResult = await getInternalLecturerReportQuery(httpClient)

  return (
    <PageScaffold
      title="Dosen Tetap"
      description="Tambah, perbarui, atau hapus data dosen tetap."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Dosen Tetap',
          href: '/dashboard/lecturers',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <InternalLecturersListSummary
          initialData={
            reportResult.error?.status === 401 ? undefined : reportResult
          }
        />
        <LecturersSearchBar
          initialParams={params}
          lecturerType={LecturerType.internal}
        />
        <LecturersList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
          lecturerType={LecturerType.internal}
        />
      </main>
    </PageScaffold>
  )
}
