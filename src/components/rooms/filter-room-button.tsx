'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FilterButton } from '../common/filter-button'
import RoomFilterForm, { getRoomFilterParams } from './room-filter-form'

export default function FilterRoomButton() {
  const searchParams = useSearchParams()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } = getRoomFilterParams(searchParams)

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title="Filter Ruangan"
      open={open}
      onOpenChange={setOpen}
    >
      {open && <RoomFilterForm onComplete={() => setOpen(false)} />}
    </FilterButton>
  )
}
