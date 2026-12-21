'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilterButton } from '../common/filter-button'
import TitleFilterForm, { getTitleFilterParams } from './title-filter-form'

export default function FilterTitleButton() {
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } = getTitleFilterParams(searchParams)

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title="Filter Jabatan Struktural"
      open={open}
      onOpenChange={setOpen}
    >
      {open && <TitleFilterForm onComplete={() => setOpen(false)} />}
    </FilterButton>
  )
}
