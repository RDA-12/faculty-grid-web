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

const ALL_VALUE = '__all__'

type CourseDeliveryTypeSelectorProps = {
  id?: string
  value?: CourseDeliveryType
  onValueChange?: (type?: CourseDeliveryType) => void
  allowEmpty?: boolean
}

export default function CourseDeliveryTypeSelector({
  id,
  value,
  onValueChange,
  allowEmpty = false,
}: CourseDeliveryTypeSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        if (!onValueChange) return
        if (allowEmpty && v === ALL_VALUE) {
          onValueChange(undefined)
          return
        }
        onValueChange(v as CourseDeliveryType)
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih metode perkuliahan" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Metode Perkuliahan</SelectLabel>
          {allowEmpty && (
            <SelectItem value={ALL_VALUE}>Semua metode perkuliahan</SelectItem>
          )}
          <SelectItem value={CourseDeliveryType.theory}>Teori</SelectItem>
          <SelectItem value={CourseDeliveryType.labwork}>Praktikum</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
