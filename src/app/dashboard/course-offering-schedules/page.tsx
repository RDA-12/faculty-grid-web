export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import CourseOfferingSchedulesList from '@/components/course-offering-schedules/course-offering-schedules-list'
import CourseOfferingSchedulesSearchBar from '@/components/course-offering-schedules/course-offering-schedules-search-bar'
import httpClient from '@/lib/common/http-client/http-client.server'
import { getCourseOfferingSchedulesQuery } from '@/lib/course-offering-schedules/course-offering-schedules.query'
import { connection } from 'next/server'
import z from 'zod'

export default async function CourseOfferingSchedulesPage(
  props: PageProps<'/dashboard/course-offering-schedules'>,
) {
  await connection()
  const searchParams = (await props.searchParams) as Record<
    string,
    string | undefined
  >
  const dateFromParsed = z.iso.date().safeParse(searchParams['dateFrom'])
  const dateToParsed = z.iso.date().safeParse(searchParams['dateTo'])
  const params = {
    search: searchParams['search'] ?? undefined,
    courseOfferingId: searchParams['courseOfferingId'] ?? undefined,
    lecturerId: searchParams['lecturerId'] ?? undefined,
    roomId: searchParams['roomId'] ?? undefined,
    termId: searchParams['termId'] ?? undefined,
    dateFrom: dateFromParsed.success ? dateFromParsed.data : undefined,
    dateTo: dateToParsed.success ? dateToParsed.data : undefined,
    page: searchParams['page'] ? Number(searchParams['page']) : undefined,
    pageSize: searchParams['pageSize']
      ? Number(searchParams['pageSize'])
      : undefined,
  }
  const result = await getCourseOfferingSchedulesQuery(httpClient, params)

  return (
    <PageScaffold
      title="Jadwal Perkuliahan"
      description="Tambah, perbarui, atau hapus data jadwal perkuliahan. Pilih salah satu jadwal untuk melihat data lengkapnya."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Jadwal Perkuliahan',
          href: '/dashboard/course-offering-schedules',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <CourseOfferingSchedulesSearchBar initialParams={params} />
        <CourseOfferingSchedulesList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
