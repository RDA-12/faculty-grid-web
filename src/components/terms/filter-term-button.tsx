'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilterButton } from '../common/filter-button'
import TermFilterForm, { getTermFilterParams } from './term-filter-form'

export default function FilterTermButton() {
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } = getTermFilterParams(searchParams)

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title="Filter Semester Akademik"
      open={open}
      onOpenChange={setOpen}
    >
      {open && <TermFilterForm onComplete={() => setOpen(false)} />}
    </FilterButton>
  )
}
