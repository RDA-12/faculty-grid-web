'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilterButton } from '../common/filter-button'
import AcademicYearFilterForm, {
  getAcademicYearFilterParams,
} from './academic-year-filter-form'

export default function FilterAcademicYearButton() {
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } = getAcademicYearFilterParams(searchParams)

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title="Filter Tahun Akademik"
      open={open}
      onOpenChange={setOpen}
    >
      {open && <AcademicYearFilterForm onComplete={() => setOpen(false)} />}
    </FilterButton>
  )
}
