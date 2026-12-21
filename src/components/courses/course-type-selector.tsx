import { CourseType } from '@/lib/courses/course.types'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

const ALL_VALUE = '__all__'

type CourseTypeSelectorProps = {
  id?: string
  value?: CourseType
  onValueChange?: (type?: CourseType) => void
  allowEmpty?: boolean
}

export default function CourseTypeSelector({
  id,
  value,
  onValueChange,
  allowEmpty = false,
}: CourseTypeSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        if (!onValueChange) return
        if (allowEmpty && v === ALL_VALUE) {
          onValueChange(undefined)
          return
        }
        onValueChange(v as CourseType)
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih jenis mata kuliah" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Jenis Mata Kuliah</SelectLabel>
          {allowEmpty && (
            <SelectItem value={ALL_VALUE}>Semua jenis mata kuliah</SelectItem>
          )}
          <SelectItem value={CourseType.mandatory}>Wajib</SelectItem>
          <SelectItem value={CourseType.elective}>Pilihan</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
