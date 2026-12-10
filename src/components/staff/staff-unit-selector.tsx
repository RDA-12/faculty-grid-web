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
  disabled?: boolean
  allowedScopes?: StaffUnitScope[]
}

const DEFAULT_ALLOWED_SCOPES: StaffUnitScope[] = [
  StaffUnitScope.university,
  StaffUnitScope.faculty,
  StaffUnitScope.program,
]

const SCOPE_LABELS: Record<StaffUnitScope, string> = {
  [StaffUnitScope.university]: 'Universitas',
  [StaffUnitScope.faculty]: 'Fakultas',
  [StaffUnitScope.program]: 'Program Studi',
}

export default function StaffUnitSelector({
  id,
  value,
  onValueChange,
  ariaLabel,
  'aria-invalid': ariaInvalid,
  disabled = false,
  allowedScopes = DEFAULT_ALLOWED_SCOPES,
}: StaffUnitSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      disabled={disabled}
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
        disabled={disabled}
        className="w-full"
      >
        <SelectValue placeholder="Pilih unit kerja" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Unit Kerja</SelectLabel>
          {allowedScopes.map((scopeOption) => (
            <SelectItem key={scopeOption} value={scopeOption}>
              {SCOPE_LABELS[scopeOption]}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
