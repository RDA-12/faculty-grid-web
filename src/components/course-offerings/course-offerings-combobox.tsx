'use client'

import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import { useCourseOfferings } from '@/lib/course-offerings/course-offerings.hook'
import type { CourseOffering } from '@/lib/course-offerings/course-offering.types'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../ui/combobox'

type CourseOfferingsComboboxProps = {
  value?: CourseOffering | null
  isLoading?: boolean
  disabled?: boolean
  onValueChange?: (courseOffering?: CourseOffering | null) => void
}

function formatCourseOfferingLabel(courseOffering: CourseOffering) {
  return `${courseOffering.course.name} - ${courseOffering.name}`
}

export default function CourseOfferingsCombobox({
  value,
  isLoading = false,
  disabled = false,
  onValueChange,
}: CourseOfferingsComboboxProps) {
  const [search, setSearch] = useState<string | undefined>()
  const [searchQuery] = useDebounce(search, 500)
  const { courseOfferings } = useCourseOfferings(undefined, {
    search: searchQuery,
  })

  const fetchedItems = courseOfferings?.data ?? []
  const items =
    value && !fetchedItems.some((item) => item.id === value.id)
      ? [value, ...fetchedItems]
      : fetchedItems

  return (
    <Combobox<CourseOffering>
      autoHighlight
      items={items}
      itemToStringLabel={formatCourseOfferingLabel}
      isItemEqualToValue={(a, b) => a.id === b.id}
      {...(value !== undefined ? { value } : {})}
      onValueChange={(e) => {
        if (onValueChange) {
          onValueChange(e)
        }
      }}
    >
      <ComboboxInput
        id="Pilih kelas perkuliahan"
        aria-label="Pilih kelas perkuliahan"
        placeholder="Pilih kelas perkuliahan"
        isLoading={isLoading}
        disabled={disabled}
        showClear
        onChangeCapture={(e) => {
          const val = e.target.value
          setSearch(val)
        }}
      />
      <ComboboxContent>
        <ComboboxEmpty>
          Tidak ada kelas perkuliahan yang ditemukan
        </ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item.id} value={item}>
              {formatCourseOfferingLabel(item)}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
