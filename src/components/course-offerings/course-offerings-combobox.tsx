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

export type CourseOfferingOption = Pick<
  CourseOffering,
  'id' | 'name' | 'course'
>

type CourseOfferingsComboboxProps<
  T extends CourseOfferingOption = CourseOffering,
> = {
  value?: T | null
  isLoading?: boolean
  disabled?: boolean
  onValueChange?: (courseOffering?: T | CourseOffering | null) => void
}

function formatCourseOfferingLabel(courseOffering: CourseOfferingOption) {
  return `${courseOffering.course.name} - ${courseOffering.name}`
}

export default function CourseOfferingsCombobox<
  T extends CourseOfferingOption = CourseOffering,
>({
  value,
  isLoading = false,
  disabled = false,
  onValueChange,
}: CourseOfferingsComboboxProps<T>) {
  const [search, setSearch] = useState<string | undefined>()
  const [searchQuery] = useDebounce(search, 500)
  const { courseOfferings } = useCourseOfferings(undefined, {
    search: searchQuery,
  })

  const fetchedItems = courseOfferings?.data ?? []
  const items: (T | CourseOffering)[] =
    value && !fetchedItems.some((item) => item.id === value.id)
      ? [value, ...fetchedItems]
      : fetchedItems

  return (
    <Combobox<T | CourseOffering>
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
