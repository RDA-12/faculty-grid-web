export type CourseOfferingSchedule = {
  id: string
  courseOfferingId: string
  /** Week number, could 1,2,3...,N */
  weekNumber: number
  /** Date string in yyyy-mm-d format, e.g. 2026-12-08 */
  date: string
  /** time in format HH:mm, e.g. 08:30 */
  startTime: string
  /** time in format HH:mm, e.g. 08:30 */
  endTime: string
  lecturerId: string
  roomId: string
}
