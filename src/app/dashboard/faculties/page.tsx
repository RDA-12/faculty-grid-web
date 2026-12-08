export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import FacultiesList from '@/components/faculties/faculties-list'
import FacultiesListSummary from '@/components/faculties/faculties-list-summary'
import FacultiesSearchBar from '@/components/faculties/faculties-search-bar'
import httpClient from '@/lib/common/http-client/http-client.server'
import { getFacultiesQuery } from '@/lib/faculties/faculties.query'
import { getFacultyReportQuery } from '@/lib/reports/reports.query'
import { connection } from 'next/server'

export default async function FacultiesListPage(
  props: PageProps<'/dashboard/faculties'>,
) {
  await connection()
  const searchParams = (await props.searchParams) as Record<
    string,
    string | undefined
  >
  const params = {
    search: searchParams['search'] ?? undefined,
    page: searchParams['page'] ? Number(searchParams['page']) : undefined,
    pageSize: searchParams['pageSize']
      ? Number(searchParams['pageSize'])
      : undefined,
  }
  const result = await getFacultiesQuery(httpClient, params)
  const reportResult = await getFacultyReportQuery(httpClient)

  return (
    <PageScaffold
      title="Data Fakultas"
      description="Tambah, perbarui, atau hapus data fakultas. Pilih salah satu fakultas untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Data Fakultas',
          href: '/dashboard/faculties',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <FacultiesListSummary
          initialData={
            reportResult.error?.status === 401 ? undefined : reportResult
          }
        />
        <FacultiesSearchBar initialParams={params} />
        <FacultiesList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
