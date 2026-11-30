export const instant = false

import AddBuildingButton from '@/components/buildings/add-building-button'
import PageScaffold from '@/components/common/page-scaffold'

export default async function BuildingsListPage(
  _props: PageProps<'/dashboard/buildings'>,
) {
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
        <AddBuildingButton />
        <div>Buildings list is in development</div>
      </main>
    </PageScaffold>
  )
}
