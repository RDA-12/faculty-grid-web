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

type CourseTypeSelectorProps = {
  id?: string
  value?: CourseType
  onValueChange?: (type?: CourseType) => void
}

export default function CourseTypeSelector({
  id,
  value,
  onValueChange,
}: CourseTypeSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        const val = v as CourseType
        if (onValueChange) {
          onValueChange(val)
        }
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih jenis mata kuliah" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Jenis Mata Kuliah</SelectLabel>
          <SelectItem value={CourseType.mandatory}>Wajib</SelectItem>
          <SelectItem value={CourseType.elective}>Pilihan</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
