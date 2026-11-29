export const instant = false

export default async function TitleDetailPage(
  props: PageProps<'/dashboard/titles/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Jabatan Struktural dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
