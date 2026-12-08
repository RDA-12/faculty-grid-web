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

type CohortStatusSelectorProps = {
  id?: string
  value?: CohortStatus
  onValueChange?: (status?: CohortStatus) => void
  ariaLabel?: string
  'aria-invalid'?: boolean
}

export default function CohortStatusSelector({
  id,
  value,
  onValueChange,
  ariaLabel,
  'aria-invalid': ariaInvalid,
}: CohortStatusSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        const val = v as CohortStatus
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
        <SelectValue placeholder="Pilih status angkatan" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Status Angkatan</SelectLabel>
          <SelectItem value={CohortStatus.active}>Aktif</SelectItem>
          <SelectItem value={CohortStatus.graduated}>Lulus</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
