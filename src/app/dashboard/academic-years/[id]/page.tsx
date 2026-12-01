export const instant = false

export default async function AcademicYearDetailPage(
  props: PageProps<'/dashboard/academic-years/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Tahun Akademik dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
