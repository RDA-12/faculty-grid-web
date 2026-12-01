export enum TermStatus {
  planned = 'planned',
  active = 'active',
  archived = 'archived',
}

export type Term = {
  id: string
  academicYearId: string
  name: string
  /**
   * Date string with format year-month-date.
   * E.g. 2026-12-01
   *
   */
  startDate: string
  /**
   * Date string with format year-month-date.
   * E.g. 2026-12-01
   *
   */
  endDate: string
  status: TermStatus
}
