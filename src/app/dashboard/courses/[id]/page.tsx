export const instant = false

export default async function CourseDetailPage(
  props: PageProps<'/dashboard/courses/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Mata Kuliah dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
