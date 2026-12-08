export const instant = false

export default async function GuestLecturerDetailPage(
  props: PageProps<'/dashboard/guest-lecturers/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Dosen Tamu dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
