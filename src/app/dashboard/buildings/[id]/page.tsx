export const instant = false

export default async function BuildingDetailPage(
  props: PageProps<'/dashboard/buildings/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Gedung dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
