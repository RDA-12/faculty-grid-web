'use client'

import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import { usePrograms } from '@/lib/programs/programs.hook'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../ui/combobox'
import type { Program } from '@/lib/programs/program.types'

type ProgramsComboboxProps = {
  value?: Program | null
  isLoading?: boolean
  disabled?: boolean
  onValueChange?: (program?: Program | null) => void
}

export default function ProgramsCombobox({
  value,
  isLoading = false,
  disabled = false,
  onValueChange,
}: ProgramsComboboxProps) {
  const [search, setSearch] = useState<string | undefined>()
  const [searchQuery] = useDebounce(search, 500)
  const { programs } = usePrograms(undefined, { search: searchQuery })

  const fetchedItems = programs?.data ?? []
  const items =
    value && !fetchedItems.some((item) => item.id === value.id)
      ? [value, ...fetchedItems]
      : fetchedItems

  return (
    <Combobox<Program>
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
        id="Pilih program studi"
        aria-label="Pilih program studi"
        placeholder="Pilih program studi"
        isLoading={isLoading}
        disabled={disabled}
        showClear
        onChangeCapture={(e) => {
          const val = e.target.value
          setSearch(val)
        }}
      />
      <ComboboxContent>
        <ComboboxEmpty>Tidak ada program studi yang ditemukan</ComboboxEmpty>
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
