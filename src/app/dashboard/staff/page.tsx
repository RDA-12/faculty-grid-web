export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import StaffList from '@/components/staff/staff-list'
import StaffSearchBar from '@/components/staff/staff-search-bar'
import httpClient from '@/lib/common/http-client/http-client.server'
import { getSessionData } from '@/lib/common/user-session'
import { getStaffQuery } from '@/lib/staff/staff.query'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import { connection } from 'next/server'

export default async function StaffPage(props: PageProps<'/dashboard/staff'>) {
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
    facultyId:
      scope?.type === 'faculty'
        ? scope.facultyId
        : scope?.type === 'program'
          ? undefined
          : (searchParams['facultyId'] ?? undefined),
    programId:
      scope?.type === 'program'
        ? scope.programId
        : scope?.type === 'faculty'
          ? undefined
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
  const result = await getStaffQuery(httpClient, params)

  return (
    <PageScaffold
      title="Tenaga Kependidikan"
      description="Tambah, perbarui, atau hapus data tenaga kependidikan. Pilih salah satu tenaga kependidikan untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Tenaga Kependidikan',
          href: '/dashboard/staff',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <StaffSearchBar initialParams={params} />
        <StaffList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
