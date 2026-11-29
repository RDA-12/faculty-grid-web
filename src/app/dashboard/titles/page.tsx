import PageScaffold from '@/components/common/page-scaffold'
import AddTitleButton from '@/components/titles/add-title-button'

export default async function TitlesPage(
  _props: PageProps<'/dashboard/titles'>,
) {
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
        <AddTitleButton />
        <p>Data Jabatan Struktural is in development</p>
      </main>
    </PageScaffold>
  )
}
