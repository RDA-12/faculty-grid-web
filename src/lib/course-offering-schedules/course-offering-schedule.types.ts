export type CourseOfferingCourseOfferingSchedule = {
  id: string
  name: string
  courseId: string
  courseName: string
}

export type LecturerCourseOfferingSchedule = {
  id: string
  displayName: string
}

export type RoomCourseOfferingSchedule = {
  id: string
  name: string
}

export type CourseOfferingSchedule = {
  id: string
  courseOffering: CourseOfferingCourseOfferingSchedule
  /** Week number, could 1,2,3...,N */
  weekNumber: number
  /** Date string in yyyy-mm-d format, e.g. 2026-12-08 */
  date: string
  /** time in format HH:mm, e.g. 08:30 */
  startTime: string
  /** time in format HH:mm, e.g. 08:30 */
  endTime: string
  lecturer: LecturerCourseOfferingSchedule
  room: RoomCourseOfferingSchedule | null
}
