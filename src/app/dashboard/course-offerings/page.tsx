export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import AddCourseOfferingButton from '@/components/course-offerings/add-course-offering-button'

export default async function CourseOfferingsListPage(
  _props: PageProps<'/dashboard/course-offerings'>,
) {
  return (
    <PageScaffold
      title="Kelas Perkuliahan"
      description="Tambah, perbarui, atau hapus data kelas perkuliahan. Pilih salah satu kelas untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Kelas Perkuliahan',
          href: '/dashboard/course-offerings',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <AddCourseOfferingButton />
        <div>Course offerings list is in development</div>
      </main>
    </PageScaffold>
  )
}
