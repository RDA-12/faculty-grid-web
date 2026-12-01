export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import AddAcademicYearButton from '@/components/academic-years/add-academic-year-button'

export default async function AcademicYearsListPage(
  _props: PageProps<'/dashboard/academic-years'>,
) {
  return (
    <PageScaffold
      title="Tahun Akademik"
      description="Tambah, perbarui, atau hapus data tahun akademik. Pilih salah satu tahun akademik untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Tahun Akademik',
          href: '/dashboard/academic-years',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <AddAcademicYearButton />
        <p>Academic Years is in DEVELOPMENT</p>
      </main>
    </PageScaffold>
  )
}
