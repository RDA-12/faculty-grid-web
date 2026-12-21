import { EmploymentStatus } from '@/lib/utils'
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

type EmploymentStatusSelectorProps = {
  id?: string
  value?: EmploymentStatus
  onValueChange?: (status?: EmploymentStatus) => void
  allowEmpty?: boolean
}

export default function EmploymentStatusSelector({
  id,
  value,
  onValueChange,
  allowEmpty = false,
}: EmploymentStatusSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        if (!onValueChange) return
        if (allowEmpty && v === ALL_VALUE) {
          onValueChange(undefined)
          return
        }
        onValueChange(v as EmploymentStatus)
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih status kepegawaian" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Status Kepegawaian</SelectLabel>
          {allowEmpty && (
            <SelectItem value={ALL_VALUE}>Semua status kepegawaian</SelectItem>
          )}
          <SelectItem value={EmploymentStatus.asn}>ASN</SelectItem>
          <SelectItem value={EmploymentStatus.military}>Militer</SelectItem>
          <SelectItem value={EmploymentStatus.contract}>Kontrak</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
