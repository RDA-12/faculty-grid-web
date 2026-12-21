'use client'

import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import { useTerms } from '@/lib/terms/terms.hook'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../ui/combobox'
import type { Term } from '@/lib/terms/term.types'

type TermsComboboxProps = {
  value?: Term | null
  academicYearId?: string
  isLoading?: boolean
  disabled?: boolean
  onValueChange?: (term?: Term | null) => void
}

export default function TermsCombobox({
  value,
  academicYearId,
  isLoading = false,
  disabled = false,
  onValueChange,
}: TermsComboboxProps) {
  const [search, setSearch] = useState<string | undefined>()
  const [searchQuery] = useDebounce(search, 500)
  const { terms } = useTerms(undefined, {
    search: searchQuery,
    ...(academicYearId ? { academicYearId } : {}),
  })

  const fetchedItems = terms?.data ?? []
  const items =
    value && !fetchedItems.some((item) => item.id === value.id)
      ? [value, ...fetchedItems]
      : fetchedItems

  return (
    <Combobox<Term>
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
        id="Pilih semester"
        aria-label="Pilih semester"
        placeholder="Pilih semester"
        isLoading={isLoading}
        disabled={disabled}
        showClear={!disabled}
        onChangeCapture={(e) => {
          const val = e.target.value
          setSearch(val)
        }}
      />
      <ComboboxContent>
        <ComboboxEmpty>Tidak ada semester yang ditemukan</ComboboxEmpty>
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
