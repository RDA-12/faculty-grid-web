'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { LecturerType } from '@/lib/lecturers/lecturer.types'
import { FilterButton } from '../common/filter-button'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import LecturerFilterForm, {
  getLecturerFilterParams,
} from './lecturer-filter-form'

type FilterLecturerButtonProps = {
  lecturerType?: LecturerType
}

export default function FilterLecturerButton({
  lecturerType = LecturerType.internal,
}: FilterLecturerButtonProps) {
  const searchParams = useSearchParams()
  const { scope } = useDashboardScope()
  const [open, setOpen] = useState(false)

  const { activeFilterCount } = getLecturerFilterParams(
    searchParams,
    scope,
    lecturerType,
  )

  return (
    <FilterButton
      activeFilterCount={activeFilterCount}
      title={
        lecturerType === LecturerType.guest
          ? 'Filter Dosen Tamu'
          : 'Filter Dosen Tetap'
      }
      open={open}
      onOpenChange={setOpen}
    >
      {open && (
        <LecturerFilterForm
          lecturerType={lecturerType}
          onComplete={() => setOpen(false)}
        />
      )}
    </FilterButton>
  )
}
