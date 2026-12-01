export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import AcademicYearsList from '@/components/academic-years/academic-years-list'
import AcademicYearsSearchBar from '@/components/academic-years/academic-years-search-bar'
import { AcademicYearStatus } from '@/lib/academic-years/academic-year.types'
import { getAcademicYearsQuery } from '@/lib/academic-years/academic-years.query'
import httpClient from '@/lib/common/http-client/http-client.server'
import { connection } from 'next/server'

export default async function AcademicYearsListPage(
  props: PageProps<'/dashboard/academic-years'>,
) {
  await connection()
  const searchParams = (await props.searchParams) as Record<
    string,
    string | undefined
  >
  const statusParam = searchParams['status']
  const status = Object.values(AcademicYearStatus).includes(
    statusParam as AcademicYearStatus,
  )
    ? (statusParam as AcademicYearStatus)
    : undefined
  const params = {
    search: searchParams['search'] ?? undefined,
    status,
    page: searchParams['page'] ? Number(searchParams['page']) : undefined,
    pageSize: searchParams['pageSize']
      ? Number(searchParams['pageSize'])
      : undefined,
  }
  const result = await getAcademicYearsQuery(httpClient, params)

  return (
    <PageScaffold
      title="Tahun Akademik"
      description="Tambah, perbarui, atau hapus data tahun akademik. Pilih salah satu tahun akademik untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Tahun Akademik',
          href: '/dashboard/academic-years',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <AcademicYearsSearchBar initialParams={params} />
        <AcademicYearsList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
