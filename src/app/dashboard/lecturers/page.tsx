import PageScaffold from '@/components/common/page-scaffold'
import AddLecturerButton from '@/components/lecturers/add-lecturer-button'

export default async function LecturersPage(
  _props: PageProps<'/dashboard/lecturers'>,
) {
  return (
    <PageScaffold
      title="Data Dosen"
      description="Tambah, perbarui, atau hapus data dosen."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Data Dosen',
          href: '/dashboard/lecturers',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <AddLecturerButton />
        <p>Data Dosen is in development</p>
      </main>
    </PageScaffold>
  )
}
