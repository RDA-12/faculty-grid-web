export enum CourseType {
  mandatory = 'mandatory',
  elective = 'elective',
}

export enum CourseDeliveryType {
  theory = 'theory',
  labwork = 'labwork',
}

export type Course = {
  id: string
  code: string
  name: string
  /** Total SKS */
  credits: number
  /**
   * Semester when this course is offered
   *
   * Could be 1 to 16
   */
  semester: number
  courseType: CourseType
  deliveryType: CourseDeliveryType
  programId: string
}
