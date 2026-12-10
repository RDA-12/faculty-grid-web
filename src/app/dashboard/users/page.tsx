export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import UsersList from '@/components/users/users-list'
import UsersSearchBar from '@/components/users/users-search-bar'
import httpClient from '@/lib/common/http-client/http-client.server'
import { getSessionData } from '@/lib/common/user-session'
import { Role } from '@/lib/users/user.types'
import { getUsersQuery } from '@/lib/users/users.query'
import { connection } from 'next/server'

export default async function UsersListPage(
  props: PageProps<'/dashboard/users'>,
) {
  await connection()
  const searchParams = (await props.searchParams) as Record<
    string,
    string | undefined
  >
  const roleParam = searchParams['role']
  const role = Object.values(Role).includes(roleParam as Role)
    ? (roleParam as Role)
    : undefined
  const { scope } = await getSessionData()
  const params = {
    search: searchParams['search'] ?? undefined,
    role,
    facultyId:
      scope?.type === 'faculty'
        ? scope.facultyId
        : scope?.type === 'program'
          ? undefined
          : (searchParams['facultyId'] ?? undefined),
    programId:
      scope?.type === 'program'
        ? scope.programId
        : scope?.type === 'faculty'
          ? undefined
          : (searchParams['programId'] ?? undefined),
    page: searchParams['page'] ? Number(searchParams['page']) : undefined,
    pageSize: searchParams['pageSize']
      ? Number(searchParams['pageSize'])
      : undefined,
  }
  const result = await getUsersQuery(httpClient, params)

  return (
    <PageScaffold
      title="Pengguna"
      description="Kelola data pengguna sistem. Pilih salah satu pengguna untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Pengguna',
          href: '/dashboard/users',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <UsersSearchBar initialParams={params} />
        <UsersList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
