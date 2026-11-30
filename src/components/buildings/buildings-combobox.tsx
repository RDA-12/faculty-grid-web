'use client'

import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import { useBuildings } from '@/lib/buildings/buildings.hook'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../ui/combobox'
import type { Building } from '@/lib/buildings/building.types'

type BuildingsComboboxProps = {
  value?: Building | null
  isLoading?: boolean
  disabled?: boolean
  onValueChange?: (building?: Building | null) => void
}

export default function BuildingsCombobox({
  value,
  isLoading = false,
  disabled = false,
  onValueChange,
}: BuildingsComboboxProps) {
  const [search, setSearch] = useState<string | undefined>()
  const [searchQuery] = useDebounce(search, 500)
  const { buildings } = useBuildings(undefined, { search: searchQuery })

  const fetchedItems = buildings?.data ?? []
  const items =
    value && !fetchedItems.some((item) => item.id === value.id)
      ? [value, ...fetchedItems]
      : fetchedItems

  return (
    <Combobox<Building>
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
        id="Pilih gedung"
        aria-label="Pilih gedung"
        placeholder="Pilih gedung"
        isLoading={isLoading}
        disabled={disabled}
        showClear
        onChangeCapture={(e) => {
          const val = e.target.value
          setSearch(val)
        }}
      />
      <ComboboxContent>
        <ComboboxEmpty>Tidak ada gedung yang ditemukan</ComboboxEmpty>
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
