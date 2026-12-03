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
}

export default function UserRoleSelector({
  id,
  value,
  onValueChange,
}: UserRoleSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        const val = v as Role
        if (onValueChange) {
          onValueChange(val)
        }
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih role" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Role</SelectLabel>
          <SelectItem value={Role.admin}>Admin</SelectItem>
          <SelectItem value={Role.adminFaculty}>Admin Fakultas</SelectItem>
          <SelectItem value={Role.adminProgram}>Admin Program Studi</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
