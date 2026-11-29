import { EmploymentStatus } from '@/lib/lecturers/lecturer.types'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

type EmploymentStatusSelectorProps = {
  id?: string
  value?: EmploymentStatus
  onValueChange?: (status?: EmploymentStatus) => void
}

export default function EmploymentStatusSelector({
  id,
  value,
  onValueChange,
}: EmploymentStatusSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        const val = v as EmploymentStatus
        if (onValueChange) {
          onValueChange(val)
        }
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih status kepegawaian" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Status Kepegawaian</SelectLabel>
          <SelectItem value={EmploymentStatus.asn}>ASN</SelectItem>
          <SelectItem value={EmploymentStatus.military}>Militer</SelectItem>
          <SelectItem value={EmploymentStatus.contract}>Kontrak</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
