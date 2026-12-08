export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import CohortsList from '@/components/cohorts/cohorts-list'
import CohortsSearchBar from '@/components/cohorts/cohorts-search-bar'
import { CohortStatus } from '@/lib/cohorts/cohort.types'
import { getCohortsQuery } from '@/lib/cohorts/cohorts.query'
import httpClient from '@/lib/common/http-client/http-client.server'
import { connection } from 'next/server'
import z from 'zod'

export default async function CohortsPage(
  props: PageProps<'/dashboard/cohorts'>,
) {
  await connection()
  const searchParams = (await props.searchParams) as Record<
    string,
    string | undefined
  >
  const statusParam = searchParams['status']
  const status = Object.values(CohortStatus).includes(
    statusParam as CohortStatus,
  )
    ? (statusParam as CohortStatus)
    : undefined
  const entryYearParsed = searchParams['entryYear']
    ? z
        .number()
        .int()
        .min(1900)
        .max(2100)
        .safeParse(Number(searchParams['entryYear']))
    : undefined
  const params = {
    search: searchParams['search'] ?? undefined,
    status,
    entryYear: entryYearParsed?.success ? entryYearParsed.data : undefined,
    page: searchParams['page'] ? Number(searchParams['page']) : undefined,
    pageSize: searchParams['pageSize']
      ? Number(searchParams['pageSize'])
      : undefined,
  }
  const result = await getCohortsQuery(httpClient, params)

  return (
    <PageScaffold
      title="Angkatan"
      description="Tambah, perbarui, atau hapus data angkatan. Pilih salah satu angkatan untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Angkatan',
          href: '/dashboard/cohorts',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <CohortsSearchBar initialParams={params} />
        <CohortsList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
