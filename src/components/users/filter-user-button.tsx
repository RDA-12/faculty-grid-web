'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilterButton } from '../common/filter-button'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import UserFilterForm, { getUserFilterParams } from './user-filter-form'

export default function FilterUserButton() {
  const searchParams = useSearchParams()
  const { scope } = useDashboardScope()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } = getUserFilterParams(searchParams, scope)

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title="Filter Pengguna"
      open={open}
      onOpenChange={setOpen}
    >
      {open && <UserFilterForm onComplete={() => setOpen(false)} />}
    </FilterButton>
  )
}
