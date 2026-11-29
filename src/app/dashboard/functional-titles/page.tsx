import PageScaffold from '@/components/common/page-scaffold'
import AddFunctionalTitleButton from '@/components/functional-titles/add-functional-title-button'

export default async function FunctionalTitlesPage(
  _props: PageProps<'/dashboard/functional-titles'>,
) {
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
        <AddFunctionalTitleButton />
        <p>Data Jabatan Fungsional is in development</p>
      </main>
    </PageScaffold>
  )
}
