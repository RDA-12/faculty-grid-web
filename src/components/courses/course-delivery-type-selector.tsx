import { CourseDeliveryType } from '@/lib/courses/course.types'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

type CourseDeliveryTypeSelectorProps = {
  id?: string
  value?: CourseDeliveryType
  onValueChange?: (type?: CourseDeliveryType) => void
}

export default function CourseDeliveryTypeSelector({
  id,
  value,
  onValueChange,
}: CourseDeliveryTypeSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        const val = v as CourseDeliveryType
        if (onValueChange) {
          onValueChange(val)
        }
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih metode perkuliahan" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Metode Perkuliahan</SelectLabel>
          <SelectItem value={CourseDeliveryType.theory}>Teori</SelectItem>
          <SelectItem value={CourseDeliveryType.labwork}>Praktikum</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
