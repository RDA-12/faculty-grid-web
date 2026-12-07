'use client'

import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import { useLecturers } from '@/lib/lecturers/lecturers.hook'
import type { Lecturer } from '@/lib/lecturers/lecturer.types'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../ui/combobox'

export type LecturerOption = Pick<Lecturer, 'id' | 'displayName'>

type LecturersComboboxProps<T extends LecturerOption = Lecturer> = {
  value?: T | null
  isLoading?: boolean
  disabled?: boolean
  onValueChange?: (lecturer?: T | Lecturer | null) => void
}

export default function LecturersCombobox<T extends LecturerOption = Lecturer>({
  value,
  isLoading = false,
  disabled = false,
  onValueChange,
}: LecturersComboboxProps<T>) {
  const [search, setSearch] = useState<string | undefined>()
  const [searchQuery] = useDebounce(search, 500)
  const { lecturers } = useLecturers(undefined, { search: searchQuery })

  const fetchedItems = lecturers?.data ?? []
  const items: (T | Lecturer)[] =
    value && !fetchedItems.some((item) => item.id === value.id)
      ? [value, ...fetchedItems]
      : fetchedItems

  return (
    <Combobox<T | Lecturer>
      autoHighlight
      items={items}
      itemToStringLabel={(it) => it.displayName}
      isItemEqualToValue={(a, b) => a.id === b.id}
      {...(value !== undefined ? { value } : {})}
      onValueChange={(e) => {
        if (onValueChange) {
          onValueChange(e)
        }
      }}
    >
      <ComboboxInput
        id="Pilih dosen"
        aria-label="Pilih dosen"
        placeholder="Pilih dosen"
        isLoading={isLoading}
        disabled={disabled}
        showClear
        onChangeCapture={(e) => {
          const val = e.target.value
          setSearch(val)
        }}
      />
      <ComboboxContent>
        <ComboboxEmpty>Tidak ada dosen yang ditemukan</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item.id} value={item}>
              {item.displayName}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
