export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import FunctionalTitlesList from '@/components/functional-titles/functional-titles-list'
import FunctionalTitlesListSummary from '@/components/functional-titles/functional-titles-list-summary'
import FunctionalTitlesSearchBar from '@/components/functional-titles/functional-titles-search-bar'
import httpClient from '@/lib/common/http-client/http-client.server'
import { getFunctionalTitlesQuery } from '@/lib/functional-titles/functional-titles.query'
import { getFunctionalTitleReportQuery } from '@/lib/reports/reports.query'
import { connection } from 'next/server'

export default async function FunctionalTitlesPage(
  props: PageProps<'/dashboard/functional-titles'>,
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
  const result = await getFunctionalTitlesQuery(httpClient, params)
  const reportResult = await getFunctionalTitleReportQuery(httpClient)

  return (
    <PageScaffold
      title="Data Jabatan Fungsional"
      description="Tambah, perbarui, atau hapus data jabatan fungsional."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Data Jabatan Fungsional',
          href: '/dashboard/functional-titles',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <FunctionalTitlesListSummary
          initialData={
            reportResult.error?.status === 401 ? undefined : reportResult
          }
        />
        <FunctionalTitlesSearchBar initialParams={params} />
        <FunctionalTitlesList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
