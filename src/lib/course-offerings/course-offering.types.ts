type CourseOfferingCourse = {
  id: string
  name: string
}

export type CourseOffering = {
  id: string
  name: string
  termId: string
  course: CourseOfferingCourse
}
