import PageScaffold from '@/components/common/page-scaffold'
import AddCourseOfferingScheduleButton from '@/components/course-offering-schedules/add-course-offering-schedule-button'

export default function CourseOfferingSchedulesPage() {
  return (
    <PageScaffold
      title="Jadwal Perkuliahan"
      description="Tambah, perbarui, atau hapus data jadwal perkuliahan."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Jadwal Perkuliahan',
          href: '/dashboard/course-offering-schedules',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <div className="flex flex-row justify-end shrink-0">
          <AddCourseOfferingScheduleButton />
        </div>
      </main>
    </PageScaffold>
  )
}
