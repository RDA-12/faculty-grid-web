'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilterButton } from '../common/filter-button'
import CohortFilterForm, { getCohortFilterParams } from './cohort-filter-form'

export default function FilterCohortButton() {
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } = getCohortFilterParams(searchParams)

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title="Filter Angkatan"
      open={open}
      onOpenChange={setOpen}
    >
      {open && <CohortFilterForm onComplete={() => setOpen(false)} />}
    </FilterButton>
  )
}
