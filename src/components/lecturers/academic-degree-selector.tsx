import { AcademicDegree } from '@/lib/lecturers/lecturer.types'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

type AcademicDegreeSelectorProps = {
  id?: string
  value?: AcademicDegree
  onValueChange?: (degree?: AcademicDegree) => void
}

export default function AcademicDegreeSelector({
  id,
  value,
  onValueChange,
}: AcademicDegreeSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        const val = v as AcademicDegree
        if (onValueChange) {
          onValueChange(val)
        }
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih pendidikan terakhir" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Pendidikan Terakhir</SelectLabel>
          <SelectItem value={AcademicDegree.bachelor}>S1 - Sarjana</SelectItem>
          <SelectItem value={AcademicDegree.master}>S2 - Magister</SelectItem>
          <SelectItem value={AcademicDegree.doctorate}>S3 - Doktor</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
