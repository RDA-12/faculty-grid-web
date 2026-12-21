import { Role } from '@/lib/users/user.types'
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

type UserRoleSelectorProps = {
  id?: string
  value?: Role
  onValueChange?: (role?: Role) => void
  disabled?: boolean
  allowedRoles?: Role[]
  allowEmpty?: boolean
}

const DEFAULT_ALLOWED_ROLES: Role[] = [
  Role.admin,
  Role.adminFaculty,
  Role.adminProgram,
]

const ROLE_LABELS: Record<Role, string> = {
  [Role.admin]: 'Admin',
  [Role.adminFaculty]: 'Admin Fakultas',
  [Role.adminProgram]: 'Admin Program Studi',
}

export default function UserRoleSelector({
  id,
  value,
  onValueChange,
  disabled = false,
  allowedRoles = DEFAULT_ALLOWED_ROLES,
  allowEmpty = false,
}: UserRoleSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      disabled={disabled}
      onValueChange={(v) => {
        if (!onValueChange) return
        if (allowEmpty && v === ALL_VALUE) {
          onValueChange(undefined)
          return
        }
        onValueChange(v as Role)
      }}
    >
      <SelectTrigger id={id} disabled={disabled} className="w-full">
        <SelectValue placeholder="Pilih role" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Role</SelectLabel>
          {allowEmpty && <SelectItem value={ALL_VALUE}>Semua role</SelectItem>}
          {allowedRoles.map((roleOption) => (
            <SelectItem key={roleOption} value={roleOption}>
              {ROLE_LABELS[roleOption]}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
