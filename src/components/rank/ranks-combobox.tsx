'use client'

import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import { useRanks } from '@/lib/rank/rank.hook'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../ui/combobox'
import type { Rank, RankType } from '@/lib/rank/rank.types'

type RanksComboboxProps = {
  value?: Rank | null
  type?: RankType
  isLoading?: boolean
  disabled?: boolean
  onValueChange?: (rank?: Rank | null) => void
}

export default function RanksCombobox({
  value,
  type,
  isLoading = false,
  disabled = false,
  onValueChange,
}: RanksComboboxProps) {
  const [search, setSearch] = useState<string | undefined>()
  const [searchQuery] = useDebounce(search, 500)
  const { ranks } = useRanks(undefined, { search: searchQuery, type })

  const fetchedItems = ranks?.data ?? []
  const items =
    value && !fetchedItems.some((item) => item.id === value.id)
      ? [value, ...fetchedItems]
      : fetchedItems

  return (
    <Combobox<Rank>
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
        id="Pilih pangkat/golongan"
        aria-label="Pilih pangkat/golongan"
        placeholder="Pilih pangkat/golongan"
        isLoading={isLoading}
        disabled={disabled}
        showClear
        onChangeCapture={(e) => {
          const val = e.target.value
          setSearch(val)
        }}
      />
      <ComboboxContent>
        <ComboboxEmpty>Tidak ada pangkat/golongan yang ditemukan</ComboboxEmpty>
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
