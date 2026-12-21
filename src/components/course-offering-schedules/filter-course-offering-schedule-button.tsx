'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilterButton } from '../common/filter-button'
import CourseOfferingScheduleFilterForm, {
  getCourseOfferingScheduleFilterParams,
} from './course-offering-schedule-filter-form'

export default function FilterCourseOfferingScheduleButton() {
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } =
    getCourseOfferingScheduleFilterParams(searchParams)

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title="Filter Jadwal Perkuliahan"
      open={open}
      onOpenChange={setOpen}
    >
      {open && (
        <CourseOfferingScheduleFilterForm onComplete={() => setOpen(false)} />
      )}
    </FilterButton>
  )
}
