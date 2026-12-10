export const instant = false

import PageScaffold from '@/components/common/page-scaffold'
import CoursesList from '@/components/courses/courses-list'
import CoursesListSummary from '@/components/courses/courses-list-summary'
import CoursesSearchBar from '@/components/courses/courses-search-bar'
import httpClient from '@/lib/common/http-client/http-client.server'
import { getSessionData } from '@/lib/common/user-session'
import { CourseDeliveryType, CourseType } from '@/lib/courses/course.types'
import { getCoursesQuery } from '@/lib/courses/courses.query'
import { getCourseReportQuery } from '@/lib/reports/reports.query'
import { connection } from 'next/server'

export default async function CoursesPage(
  props: PageProps<'/dashboard/courses'>,
) {
  await connection()
  const searchParams = (await props.searchParams) as Record<
    string,
    string | undefined
  >
  const courseTypeParam = searchParams['courseType']
  const courseType = Object.values(CourseType).includes(
    courseTypeParam as CourseType,
  )
    ? (courseTypeParam as CourseType)
    : undefined
  const deliveryTypeParam = searchParams['deliveryType']
  const deliveryType = Object.values(CourseDeliveryType).includes(
    deliveryTypeParam as CourseDeliveryType,
  )
    ? (deliveryTypeParam as CourseDeliveryType)
    : undefined
  const semesterNum = searchParams['semester']
    ? Number(searchParams['semester'])
    : undefined
  const semester =
    semesterNum !== undefined &&
    Number.isInteger(semesterNum) &&
    semesterNum >= 1 &&
    semesterNum <= 16
      ? semesterNum
      : undefined
  const { scope } = await getSessionData()
  const params = {
    search: searchParams['search'] ?? undefined,
    programId:
      scope?.type === 'program'
        ? scope.programId
        : (searchParams['programId'] ?? undefined),
    semester,
    courseType,
    deliveryType,
    page: searchParams['page'] ? Number(searchParams['page']) : undefined,
    pageSize: searchParams['pageSize']
      ? Number(searchParams['pageSize'])
      : undefined,
  }
  const result = await getCoursesQuery(httpClient, params)
  const reportResult = await getCourseReportQuery(httpClient)

  return (
    <PageScaffold
      title="Data Mata Kuliah"
      description="Tambah, perbarui, atau hapus data mata kuliah."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Data Mata Kuliah',
          href: '/dashboard/courses',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <CoursesListSummary
          initialData={
            reportResult.error?.status === 401 ? undefined : reportResult
          }
        />
        <CoursesSearchBar initialParams={params} />
        <CoursesList
          initial={result.error?.status === 401 ? undefined : result}
          params={params}
        />
      </main>
    </PageScaffold>
  )
}
