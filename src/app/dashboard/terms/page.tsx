export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import TermsList from '@/components/terms/terms-list'
import TermsSearchBar from '@/components/terms/terms-search-bar'
import httpClient from '@/lib/common/http-client/http-client.server'
import { TermStatus } from '@/lib/terms/term.types'
import { getTermsQuery } from '@/lib/terms/terms.query'
import { connection } from 'next/server'

export default async function AcademicTermsListPage(
  props: PageProps<'/dashboard/terms'>,
) {
  await connection()
  const searchParams = (await props.searchParams) as Record<
    string,
    string | undefined
  >
  const statusParam = searchParams['status']
  const status = Object.values(TermStatus).includes(statusParam as TermStatus)
    ? (statusParam as TermStatus)
    : undefined
  const params = {
    search: searchParams['search'] ?? undefined,
    academicYearId: searchParams['academicYearId'] ?? undefined,
    status,
    page: searchParams['page'] ? Number(searchParams['page']) : undefined,
    pageSize: searchParams['pageSize']
      ? Number(searchParams['pageSize'])
      : undefined,
  }
  const result = await getTermsQuery(httpClient, params)

  return (
    <PageScaffold
      title="Semester Akademik"
      description="Tambah, perbarui, atau hapus data semester akademik. Pilih salah satu semester akademik untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Semester Akademik',
          href: '/dashboard/terms',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <TermsSearchBar initialParams={params} />
        <TermsList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
