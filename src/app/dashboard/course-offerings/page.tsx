export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import CourseOfferingsList from '@/components/course-offerings/course-offerings-list'
import CourseOfferingsSearchBar from '@/components/course-offerings/course-offerings-search-bar'
import httpClient from '@/lib/common/http-client/http-client.server'
import { getCourseOfferingsQuery } from '@/lib/course-offerings/course-offerings.query'
import { connection } from 'next/server'

export default async function CourseOfferingsListPage(
  props: PageProps<'/dashboard/course-offerings'>,
) {
  await connection()
  const searchParams = (await props.searchParams) as Record<
    string,
    string | undefined
  >
  const params = {
    search: searchParams['search'] ?? undefined,
    termId: searchParams['termId'] ?? undefined,
    courseId: searchParams['courseId'] ?? undefined,
    page: searchParams['page'] ? Number(searchParams['page']) : undefined,
    pageSize: searchParams['pageSize']
      ? Number(searchParams['pageSize'])
      : undefined,
  }
  const result = await getCourseOfferingsQuery(httpClient, params)

  return (
    <PageScaffold
      title="Kelas Perkuliahan"
      description="Tambah, perbarui, atau hapus data kelas perkuliahan. Pilih salah satu kelas untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Kelas Perkuliahan',
          href: '/dashboard/course-offerings',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <CourseOfferingsSearchBar initialParams={params} />
        <CourseOfferingsList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
