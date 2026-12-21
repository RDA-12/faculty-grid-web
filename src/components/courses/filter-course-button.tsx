'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilterButton } from '../common/filter-button'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import CourseFilterForm, { getCourseFilterParams } from './course-filter-form'

export default function FilterCourseButton() {
  const searchParams = useSearchParams()
  const { scope } = useDashboardScope()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } = getCourseFilterParams(searchParams, scope)

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title="Filter Mata Kuliah"
      open={open}
      onOpenChange={setOpen}
    >
      {open && <CourseFilterForm onComplete={() => setOpen(false)} />}
    </FilterButton>
  )
}
