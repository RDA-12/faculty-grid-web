'use client'

import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import { useCourses } from '@/lib/courses/courses.hook'
import { useDashboardScope } from '../nav/dashboard-scope-provider'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '../ui/combobox'
import type { Course } from '@/lib/courses/course.types'

type CoursesComboboxProps = {
  value?: Course | null
  isLoading?: boolean
  disabled?: boolean
  onValueChange?: (course?: Course | null) => void
}

function formatCourseLabel(course: Course) {
  return `${course.code} - ${course.name}`
}

export default function CoursesCombobox({
  value,
  isLoading = false,
  disabled = false,
  onValueChange,
}: CoursesComboboxProps) {
  const [search, setSearch] = useState<string | undefined>()
  const [searchQuery] = useDebounce(search, 500)
  const { scope } = useDashboardScope()
  const { courses } = useCourses(undefined, {
    search: searchQuery,
    ...(scope.type === 'program' ? { programId: scope.programId } : {}),
  })

  const fetchedItems = courses?.data ?? []
  const items =
    value && !fetchedItems.some((item) => item.id === value.id)
      ? [value, ...fetchedItems]
      : fetchedItems

  return (
    <Combobox<Course>
      autoHighlight
      items={items}
      itemToStringLabel={formatCourseLabel}
      isItemEqualToValue={(a, b) => a.id === b.id}
      {...(value !== undefined ? { value } : {})}
      onValueChange={(e) => {
        if (onValueChange) {
          onValueChange(e)
        }
      }}
    >
      <ComboboxInput
        id="Pilih mata kuliah"
        aria-label="Pilih mata kuliah"
        placeholder="Pilih mata kuliah"
        isLoading={isLoading}
        disabled={disabled}
        showClear={!disabled}
        onChangeCapture={(e) => {
          const val = e.target.value
          setSearch(val)
        }}
      />
      <ComboboxContent>
        <ComboboxEmpty>Tidak ada mata kuliah yang ditemukan</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item.id} value={item}>
              {formatCourseLabel(item)}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
