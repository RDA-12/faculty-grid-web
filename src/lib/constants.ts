import { CourseDeliveryType } from './courses/course.types'

export const APP_VERSION = '0.3.0'

export const COURSE_MINUTES_PER_CREDIT: Record<CourseDeliveryType, number> = {
  [CourseDeliveryType.theory]: 50,
  [CourseDeliveryType.labwork]: 150,
}
