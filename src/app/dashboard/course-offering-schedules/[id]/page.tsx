export const instant = false

export default async function CourseOfferingScheduleDetailPage(
  props: PageProps<'/dashboard/course-offering-schedules/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Jadwal Perkuliahan dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
