import { CohortStatus } from '@/lib/cohorts/cohort.types'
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

type CohortStatusSelectorProps = {
  id?: string
  value?: CohortStatus
  onValueChange?: (status?: CohortStatus) => void
  ariaLabel?: string
  'aria-invalid'?: boolean
  allowEmpty?: boolean
}

export default function CohortStatusSelector({
  id,
  value,
  onValueChange,
  ariaLabel,
  'aria-invalid': ariaInvalid,
  allowEmpty = false,
}: CohortStatusSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        if (!onValueChange) return
        if (allowEmpty && v === ALL_VALUE) {
          onValueChange(undefined)
          return
        }
        onValueChange(v as CohortStatus)
      }}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        className="w-full"
      >
        <SelectValue placeholder="Pilih status angkatan" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Status Angkatan</SelectLabel>
          {allowEmpty && (
            <SelectItem value={ALL_VALUE}>Semua status angkatan</SelectItem>
          )}
          <SelectItem value={CohortStatus.active}>Aktif</SelectItem>
          <SelectItem value={CohortStatus.graduated}>Lulus</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
