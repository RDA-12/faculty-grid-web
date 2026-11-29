export const instant = false

export default async function FunctionalTitleDetailPage(
  props: PageProps<'/dashboard/functional-titles/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Jabatan Fungsional dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
