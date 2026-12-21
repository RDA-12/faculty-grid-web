'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilterButton } from '../common/filter-button'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import ProgramFilterForm, {
  getProgramFilterParams,
} from './program-filter-form'

export default function FilterProgramButton() {
  const searchParams = useSearchParams()
  const { scope } = useDashboardScope()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } = getProgramFilterParams(searchParams, scope)

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title="Filter Program Studi"
      open={open}
      onOpenChange={setOpen}
    >
      {open && <ProgramFilterForm onComplete={() => setOpen(false)} />}
    </FilterButton>
  )
}
