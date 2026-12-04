export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import UserProfileForm from '@/components/users/user-profile-form'
import httpClient from '@/lib/common/http-client/http-client.server'
import { getCurrentUserQuery } from '@/lib/users/users.query'
import { connection } from 'next/server'

export default async function UserProfilePage() {
  await connection()
  const result = await getCurrentUserQuery(httpClient)

  return (
    <PageScaffold
      title="Profil Pengguna"
      description="Perbarui informasi profil akun Anda."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Pengguna',
          href: '/dashboard/users',
        },
        {
          label: 'Profil',
          href: '/dashboard/users/profile',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0 max-w-2xl">
        <UserProfileForm
          initial={result.error?.status === 401 ? undefined : result}
        />
      </main>
    </PageScaffold>
  )
}
