export const instant = false

export default async function TermDetailPage(
  props: PageProps<'/dashboard/terms/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Semester dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
