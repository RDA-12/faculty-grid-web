export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import TitlesList from '@/components/titles/titles-list'
import TitlesSearchBar from '@/components/titles/titles-search-bar'
import httpClient from '@/lib/common/http-client/http-client.server'
import { getTitlesQuery } from '@/lib/titles/titles.query'
import { TitleScope } from '@/lib/titles/titles.types'
import { connection } from 'next/server'

export default async function TitlesPage(
  props: PageProps<'/dashboard/titles'>,
) {
  await connection()
  const searchParams = (await props.searchParams) as Record<
    string,
    string | undefined
  >
  const scopeParam = searchParams['scope']
  const scope = Object.values(TitleScope).includes(scopeParam as TitleScope)
    ? (scopeParam as TitleScope)
    : undefined
  const params = {
    search: searchParams['search'] ?? undefined,
    scope,
    page: searchParams['page'] ? Number(searchParams['page']) : undefined,
    pageSize: searchParams['pageSize']
      ? Number(searchParams['pageSize'])
      : undefined,
  }
  const result = await getTitlesQuery(httpClient, params)

  return (
    <PageScaffold
      title="Data Jabatan Struktural"
      description="Tambah, perbarui, atau hapus data jabatan struktural."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Data Jabatan Struktural',
          href: '/dashboard/titles',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <TitlesSearchBar initialParams={params} />
        <TitlesList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
