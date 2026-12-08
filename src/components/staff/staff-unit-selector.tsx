import { StaffUnitScope } from '@/lib/staff/staff.schema'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

type StaffUnitSelectorProps = {
  id?: string
  value?: StaffUnitScope
  onValueChange?: (scope?: StaffUnitScope) => void
  ariaLabel?: string
  'aria-invalid'?: boolean
}

export default function StaffUnitSelector({
  id,
  value,
  onValueChange,
  ariaLabel,
  'aria-invalid': ariaInvalid,
}: StaffUnitSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        const val = v as StaffUnitScope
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
        <SelectValue placeholder="Pilih unit kerja" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Unit Kerja</SelectLabel>
          <SelectItem value={StaffUnitScope.university}>Universitas</SelectItem>
          <SelectItem value={StaffUnitScope.faculty}>Fakultas</SelectItem>
          <SelectItem value={StaffUnitScope.program}>Program Studi</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
