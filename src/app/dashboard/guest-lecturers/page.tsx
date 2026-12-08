export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import LecturersList from '@/components/lecturers/lecturers-list'
import { GuestLecturersListSummary } from '@/components/lecturers/lecturers-list-summary'
import LecturersSearchBar from '@/components/lecturers/lecturers-search-bar'
import httpClient from '@/lib/common/http-client/http-client.server'
import { AcademicDegree } from '@/lib/utils'
import { LecturerType } from '@/lib/lecturers/lecturer.types'
import { getLecturersQuery } from '@/lib/lecturers/lecturers.query'
import { getGuestLecturerReportQuery } from '@/lib/reports/reports.query'
import { connection } from 'next/server'

export default async function GuestLecturersPage(
  props: PageProps<'/dashboard/guest-lecturers'>,
) {
  await connection()
  const searchParams = (await props.searchParams) as Record<
    string,
    string | undefined
  >
  const academicDegreeParam = searchParams['academicDegree']
  const academicDegree = Object.values(AcademicDegree).includes(
    academicDegreeParam as AcademicDegree,
  )
    ? (academicDegreeParam as AcademicDegree)
    : undefined
  const params = {
    search: searchParams['search'] ?? undefined,
    type: LecturerType.guest,
    academicDegree,
    page: searchParams['page'] ? Number(searchParams['page']) : undefined,
    pageSize: searchParams['pageSize']
      ? Number(searchParams['pageSize'])
      : undefined,
  }
  const result = await getLecturersQuery(httpClient, params)
  const reportResult = await getGuestLecturerReportQuery(httpClient)

  return (
    <PageScaffold
      title="Dosen Tamu"
      description="Tambah, perbarui, atau hapus data dosen tamu."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Dosen Tamu',
          href: '/dashboard/guest-lecturers',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <GuestLecturersListSummary
          initialData={
            reportResult.error?.status === 401 ? undefined : reportResult
          }
        />
        <LecturersSearchBar
          initialParams={params}
          lecturerType={LecturerType.guest}
        />
        <LecturersList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
          lecturerType={LecturerType.guest}
        />
      </main>
    </PageScaffold>
  )
}
