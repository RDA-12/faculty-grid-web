'use client'

import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import { useAcademicYears } from '@/lib/academic-years/academic-years.hook'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../ui/combobox'
import type { AcademicYear } from '@/lib/academic-years/academic-year.types'

type AcademicYearsComboboxProps = {
  value?: AcademicYear | null
  isLoading?: boolean
  disabled?: boolean
  onValueChange?: (academicYear?: AcademicYear | null) => void
}

export default function AcademicYearsCombobox({
  value,
  isLoading = false,
  disabled = false,
  onValueChange,
}: AcademicYearsComboboxProps) {
  const [search, setSearch] = useState<string | undefined>()
  const [searchQuery] = useDebounce(search, 500)
  const { academicYears } = useAcademicYears(undefined, { search: searchQuery })

  const fetchedItems = academicYears?.data ?? []
  const items =
    value && !fetchedItems.some((item) => item.id === value.id)
      ? [value, ...fetchedItems]
      : fetchedItems

  return (
    <Combobox<AcademicYear>
      autoHighlight
      items={items}
      itemToStringLabel={(it) => it.name}
      isItemEqualToValue={(a, b) => a.id === b.id}
      {...(value !== undefined ? { value } : {})}
      onValueChange={(e) => {
        if (onValueChange) {
          onValueChange(e)
        }
      }}
    >
      <ComboboxInput
        id="Pilih tahun akademik"
        aria-label="Pilih tahun akademik"
        placeholder="Pilih tahun akademik"
        isLoading={isLoading}
        disabled={disabled}
        showClear
        onChangeCapture={(e) => {
          const val = e.target.value
          setSearch(val)
        }}
      />
      <ComboboxContent>
        <ComboboxEmpty>Tidak ada tahun akademik yang ditemukan</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item.id} value={item}>
              {item.name}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
