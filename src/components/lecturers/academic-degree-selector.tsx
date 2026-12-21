import { AcademicDegree } from '@/lib/utils'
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

type AcademicDegreeSelectorProps = {
  id?: string
  value?: AcademicDegree
  onValueChange?: (degree?: AcademicDegree) => void
  allowEmpty?: boolean
}

export default function AcademicDegreeSelector({
  id,
  value,
  onValueChange,
  allowEmpty = false,
}: AcademicDegreeSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        if (!onValueChange) return
        if (allowEmpty && v === ALL_VALUE) {
          onValueChange(undefined)
          return
        }
        onValueChange(v as AcademicDegree)
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih pendidikan terakhir" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Pendidikan Terakhir</SelectLabel>
          {allowEmpty && (
            <SelectItem value={ALL_VALUE}>Semua pendidikan terakhir</SelectItem>
          )}
          <SelectItem value={AcademicDegree.bachelor}>S1 - Sarjana</SelectItem>
          <SelectItem value={AcademicDegree.master}>S2 - Magister</SelectItem>
          <SelectItem value={AcademicDegree.doctorate}>S3 - Doktor</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
