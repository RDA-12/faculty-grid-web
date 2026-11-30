export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import RoomsList from '@/components/rooms/rooms-list'
import RoomsSearchBar from '@/components/rooms/rooms-search-bar'
import httpClient from '@/lib/common/http-client/http-client.server'
import { RoomType } from '@/lib/rooms/room.types'
import { getRoomsQuery } from '@/lib/rooms/rooms.query'
import { connection } from 'next/server'

export default async function RoomsListPage(
  props: PageProps<'/dashboard/rooms'>,
) {
  await connection()
  const searchParams = (await props.searchParams) as Record<
    string,
    string | undefined
  >
  const typeParam = searchParams['type']
  const type = Object.values(RoomType).includes(typeParam as RoomType)
    ? (typeParam as RoomType)
    : undefined
  const params = {
    search: searchParams['search'] ?? undefined,
    buildingId: searchParams['buildingId'] ?? undefined,
    type,
    page: searchParams['page'] ? Number(searchParams['page']) : undefined,
    pageSize: searchParams['pageSize']
      ? Number(searchParams['pageSize'])
      : undefined,
  }
  const result = await getRoomsQuery(httpClient, params)

  return (
    <PageScaffold
      title="Data Ruangan"
      description="Tambah, perbarui, atau hapus data ruangan. Pilih salah satu ruangan untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Data Ruangan',
          href: '/dashboard/rooms',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <RoomsSearchBar initialParams={params} />
        <RoomsList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
