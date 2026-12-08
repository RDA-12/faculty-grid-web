export const instant = false

export default async function StaffDetailPage(
  props: PageProps<'/dashboard/staff/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Tenaga Kependidikan dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
