export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import AddRoomButton from '@/components/rooms/add-room-button'

export default async function RoomsListPage(
  _props: PageProps<'/dashboard/rooms'>,
) {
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
        <AddRoomButton />
        <div>Rooms list is in development</div>
      </main>
    </PageScaffold>
  )
}
