'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilterButton } from '../common/filter-button'
import RankFilterForm, { getRankFilterParams } from './rank-filter-form'

export default function FilterRankButton() {
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } = getRankFilterParams(searchParams)

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title="Filter Pangkat/Golongan"
      open={open}
      onOpenChange={setOpen}
    >
      {open && <RankFilterForm onComplete={() => setOpen(false)} />}
    </FilterButton>
  )
}
