'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilterButton } from '../common/filter-button'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import StaffFilterForm, { getStaffFilterParams } from './staff-filter-form'

export default function FilterStaffButton() {
  const searchParams = useSearchParams()
  const { scope } = useDashboardScope()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } = getStaffFilterParams(searchParams, scope)

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title="Filter Tenaga Kependidikan"
      open={open}
      onOpenChange={setOpen}
    >
      {open && <StaffFilterForm onComplete={() => setOpen(false)} />}
    </FilterButton>
  )
}
