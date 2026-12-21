import type { ReadonlyURLSearchParams } from 'next/navigation'
import { CourseDeliveryType } from './courses/course.types'
import { COURSE_MINUTES_PER_CREDIT } from './constants'

type SearchParams = {
  key: string
  value?: string | null
}

export function createQueryString(
  searchParams: ReadonlyURLSearchParams,
  params: SearchParams[],
) {
  const newParams = new URLSearchParams(searchParams.toString())
  for (let p of params) {
    if (p.value === undefined || p.value === null) {
      newParams.delete(p.key)
    } else {
      newParams.set(p.key, p.value)
    }
  }
  return newParams.toString()
}

export { cn } from 'cn'

export enum EmploymentStatus {
  asn = 'asn',
  military = 'military',
  contract = 'contract',
}

export enum AcademicDegree {
  bachelor = 'bachelor',
  master = 'master',
  doctorate = 'doctorate',
}

export function calculateCourseEndTime(
  startTime: string,
  credits: number,
  deliveryType: CourseDeliveryType,
): string | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(startTime)
  if (!match || !Number.isFinite(credits) || credits <= 0) {
    return null
  }
  const startMinutes = Number(match[1]) * 60 + Number(match[2])
  const endMinutes =
    startMinutes + credits * COURSE_MINUTES_PER_CREDIT[deliveryType]
  if (endMinutes >= 24 * 60) {
    return null
  }
  const hours = Math.floor(endMinutes / 60)
    .toString()
    .padStart(2, '0')
  const minutes = (endMinutes % 60).toString().padStart(2, '0')
  return `${hours}:${minutes}`
}
