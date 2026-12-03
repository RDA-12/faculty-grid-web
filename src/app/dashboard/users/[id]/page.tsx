export const instant = false

export default async function UserDetailPage(
  props: PageProps<'/dashboard/users/[id]'>,
) {
  const id = (await props.params).id

  return (
    <main className="flex flex-col gap-4">
      <h1>Detail Pengguna dengan ID {id}</h1>
      <p>IN DEVELOPMENT</p>
    </main>
  )
}
