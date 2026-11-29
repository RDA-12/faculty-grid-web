import { TitleScope } from '@/lib/titles/titles.types'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

type TitleScopeSelectorProps = {
  value?: TitleScope
  onValueChange?: (scope?: TitleScope) => void
}

export default function TitleScopeSelector({
  value,
  onValueChange,
}: TitleScopeSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        const val = v as TitleScope
        if (onValueChange) {
          onValueChange(val)
        }
      }}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Pilih lingkup jabatan" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Lingkup Jabatan</SelectLabel>
          <SelectItem value={TitleScope.faculty}>Fakultas</SelectItem>
          <SelectItem value={TitleScope.program}>Program Studi</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
