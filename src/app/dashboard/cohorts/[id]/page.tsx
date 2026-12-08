export const instant = false

export default async function CohortDetailPage(
  props: PageProps<'/dashboard/cohorts/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Angkatan dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
