export const instant = false

export default async function RoomDetailPage(
  props: PageProps<'/dashboard/rooms/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Ruangan dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
