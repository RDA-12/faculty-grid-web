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

const ALL_VALUE = '__all__'

type TermStatusSelectorProps = {
  id?: string
  value?: TermStatus
  onValueChange?: (status?: TermStatus) => void
  ariaLabel?: string
  'aria-invalid'?: boolean
  allowEmpty?: boolean
}

export default function TermStatusSelector({
  id,
  value,
  onValueChange,
  ariaLabel,
  'aria-invalid': ariaInvalid,
  allowEmpty = false,
}: TermStatusSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        if (!onValueChange) return
        if (allowEmpty && v === ALL_VALUE) {
          onValueChange(undefined)
          return
        }
        onValueChange(v as TermStatus)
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
          {allowEmpty && (
            <SelectItem value={ALL_VALUE}>Semua status semester</SelectItem>
          )}
          <SelectItem value={TermStatus.planned}>Direncanakan</SelectItem>
          <SelectItem value={TermStatus.active}>Aktif</SelectItem>
          <SelectItem value={TermStatus.archived}>Diarsipkan</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
