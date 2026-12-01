import { AcademicYearStatus } from '@/lib/academic-years/academic-year.types'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

type AcademicYearStatusSelectorProps = {
  id?: string
  value?: AcademicYearStatus
  onValueChange?: (status?: AcademicYearStatus) => void
  ariaLabel?: string
  'aria-invalid'?: boolean
}

export default function AcademicYearStatusSelector({
  id,
  value,
  onValueChange,
  ariaLabel,
  'aria-invalid': ariaInvalid,
}: AcademicYearStatusSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        const val = v as AcademicYearStatus
        if (onValueChange) {
          onValueChange(val)
        }
      }}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        className="w-full"
      >
        <SelectValue placeholder="Pilih status tahun akademik" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Status Tahun Akademik</SelectLabel>
          <SelectItem value={AcademicYearStatus.planned}>
            Direncanakan
          </SelectItem>
          <SelectItem value={AcademicYearStatus.active}>Aktif</SelectItem>
          <SelectItem value={AcademicYearStatus.archived}>
            Diarsipkan
          </SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
