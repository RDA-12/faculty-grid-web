'use client'

import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import { useFunctionalTitles } from '@/lib/functional-titles/functional-titles.hook'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../ui/combobox'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'

type FunctionalTitlesComboboxProps = {
  value?: FunctionalTitle | null
  onValueChange?: (functionalTitle?: FunctionalTitle | null) => void
}

export default function FunctionalTitlesCombobox({
  value,
  onValueChange,
}: FunctionalTitlesComboboxProps) {
  const [search, setSearch] = useState<string | undefined>()
  const [searchQuery] = useDebounce(search, 500)
  const { functionalTitles } = useFunctionalTitles(undefined, {
    search: searchQuery,
  })

  return (
    <Combobox<FunctionalTitle>
      autoHighlight
      items={functionalTitles?.data ?? []}
      itemToStringLabel={(it) => it.name}
      {...(value !== undefined ? { value } : {})}
      onValueChange={(e) => {
        if (onValueChange) {
          onValueChange(e)
        }
      }}
    >
      <ComboboxInput
        id="Pilih jabatan fungsional"
        aria-label="Pilih jabatan fungsional"
        placeholder="Pilih jabatan fungsional"
        showClear
        onChangeCapture={(e) => {
          const val = e.target.value
          setSearch(val)
        }}
      />
      <ComboboxContent>
        <ComboboxEmpty>
          Tidak ada jabatan fungsional yang ditemukan
        </ComboboxEmpty>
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
