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

type UserRoleSelectorProps = {
  id?: string
  value?: Role
  onValueChange?: (role?: Role) => void
  disabled?: boolean
  allowedRoles?: Role[]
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
}: UserRoleSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      disabled={disabled}
      onValueChange={(v) => {
        const val = v as Role
        if (onValueChange) {
          onValueChange(val)
        }
      }}
    >
      <SelectTrigger id={id} disabled={disabled} className="w-full">
        <SelectValue placeholder="Pilih role" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Role</SelectLabel>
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
