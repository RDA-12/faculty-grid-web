export const instant = false

import BuildingsList from '@/components/buildings/buildings-list'
import BuildingsSearchBar from '@/components/buildings/buildings-search-bar'
import PageScaffold from '@/components/common/page-scaffold'
import { getBuildingsQuery } from '@/lib/buildings/buildings.query'
import httpClient from '@/lib/common/http-client/http-client.server'
import { connection } from 'next/server'

export default async function BuildingsListPage(
  props: PageProps<'/dashboard/buildings'>,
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
  const result = await getBuildingsQuery(httpClient, params)

  return (
    <PageScaffold
      title="Data Gedung"
      description="Tambah, perbarui, atau hapus data gedung. Pilih salah satu gedung untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Data Gedung',
          href: '/dashboard/buildings',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <BuildingsSearchBar initialParams={params} />
        <BuildingsList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
