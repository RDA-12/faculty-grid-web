'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilterButton } from '../common/filter-button'
import CourseOfferingFilterForm, {
  getCourseOfferingFilterParams,
} from './course-offering-filter-form'

export default function FilterCourseOfferingButton() {
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } = getCourseOfferingFilterParams(searchParams)

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title="Filter Kelas Perkuliahan"
      open={open}
      onOpenChange={setOpen}
    >
      {open && <CourseOfferingFilterForm onComplete={() => setOpen(false)} />}
    </FilterButton>
  )
}
