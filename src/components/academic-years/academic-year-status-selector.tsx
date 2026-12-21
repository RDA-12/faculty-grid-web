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

const ALL_VALUE = '__all__'

type AcademicYearStatusSelectorProps = {
  id?: string
  value?: AcademicYearStatus
  onValueChange?: (status?: AcademicYearStatus) => void
  ariaLabel?: string
  'aria-invalid'?: boolean
  allowEmpty?: boolean
}

export default function AcademicYearStatusSelector({
  id,
  value,
  onValueChange,
  ariaLabel,
  'aria-invalid': ariaInvalid,
  allowEmpty = false,
}: AcademicYearStatusSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        if (!onValueChange) return
        if (allowEmpty && v === ALL_VALUE) {
          onValueChange(undefined)
          return
        }
        onValueChange(v as AcademicYearStatus)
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
          {allowEmpty && (
            <SelectItem value={ALL_VALUE}>
              Semua status tahun akademik
            </SelectItem>
          )}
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
