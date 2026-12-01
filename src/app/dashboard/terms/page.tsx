export const instant = false

import PageScaffold from '@/components/common/page-scaffold'

export default async function AcademicTermsListPage(
  _props: PageProps<'/dashboard/terms'>,
) {
  return (
    <PageScaffold
      title="Semester Akademik"
      description="Tambah, perbarui, atau hapus data semester akademik. Pilih salah satu semester akademik untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Semester Akademik',
          href: '/dashboard/terms',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <p>Academic Years is in DEVELOPMENT</p>
      </main>
    </PageScaffold>
  )
}
