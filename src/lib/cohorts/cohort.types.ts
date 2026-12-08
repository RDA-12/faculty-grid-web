export enum CohortStatus {
  active = 'active',
  graduated = 'graduated',
}

export type Cohort = {
  id: string
  name: string
  status: CohortStatus
  /** Year when this cohort enter the university */
  entryYear: number
}
