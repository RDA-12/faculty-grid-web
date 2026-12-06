'use client'

import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import { useRooms } from '@/lib/rooms/rooms.hook'
import type { Room } from '@/lib/rooms/room.types'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../ui/combobox'

type RoomsComboboxProps = {
  value?: Room | null
  isLoading?: boolean
  disabled?: boolean
  onValueChange?: (room?: Room | null) => void
}

export default function RoomsCombobox({
  value,
  isLoading = false,
  disabled = false,
  onValueChange,
}: RoomsComboboxProps) {
  const [search, setSearch] = useState<string | undefined>()
  const [searchQuery] = useDebounce(search, 500)
  const { rooms } = useRooms(undefined, { search: searchQuery })

  const fetchedItems = rooms?.data ?? []
  const items =
    value && !fetchedItems.some((item) => item.id === value.id)
      ? [value, ...fetchedItems]
      : fetchedItems

  return (
    <Combobox<Room>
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
        id="Pilih ruangan"
        aria-label="Pilih ruangan"
        placeholder="Pilih ruangan"
        isLoading={isLoading}
        disabled={disabled}
        showClear
        onChangeCapture={(e) => {
          const val = e.target.value
          setSearch(val)
        }}
      />
      <ComboboxContent>
        <ComboboxEmpty>Tidak ada ruangan yang ditemukan</ComboboxEmpty>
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
