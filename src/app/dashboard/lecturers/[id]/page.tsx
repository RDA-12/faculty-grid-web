export const instant = false

export default async function LecturerDetailPage(
  props: PageProps<'/dashboard/lecturers/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Dosen dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
