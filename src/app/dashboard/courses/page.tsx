import PageScaffold from '@/components/common/page-scaffold'
import AddCourseButton from '@/components/courses/add-course-button'

export default async function CoursesPage(
  _props: PageProps<'/dashboard/courses'>,
) {
  return (
    <PageScaffold
      title="Data Mata Kuliah"
      description="Tambah, perbarui, atau hapus data mata kuliah."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Data Mata Kuliah',
          href: '/dashboard/courses',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <AddCourseButton />
        <p>Data Mata Kuliah is in development</p>
      </main>
    </PageScaffold>
  )
}
