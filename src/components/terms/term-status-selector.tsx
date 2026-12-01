import { TermStatus } from '@/lib/terms/term.types'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

type TermStatusSelectorProps = {
  id?: string
  value?: TermStatus
  onValueChange?: (status?: TermStatus) => void
  ariaLabel?: string
  'aria-invalid'?: boolean
}

export default function TermStatusSelector({
  id,
  value,
  onValueChange,
  ariaLabel,
  'aria-invalid': ariaInvalid,
}: TermStatusSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        const val = v as TermStatus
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
        <SelectValue placeholder="Pilih status semester" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Status Semester</SelectLabel>
          <SelectItem value={TermStatus.planned}>Direncanakan</SelectItem>
          <SelectItem value={TermStatus.active}>Aktif</SelectItem>
          <SelectItem value={TermStatus.archived}>Diarsipkan</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
