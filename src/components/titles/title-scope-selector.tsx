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

const ALL_VALUE = '__all__'

type TitleScopeSelectorProps = {
  id?: string
  value?: TitleScope
  onValueChange?: (scope?: TitleScope) => void
  allowEmpty?: boolean
}

export default function TitleScopeSelector({
  id,
  value,
  onValueChange,
  allowEmpty = false,
}: TitleScopeSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        if (!onValueChange) return
        if (allowEmpty && v === ALL_VALUE) {
          onValueChange(undefined)
          return
        }
        onValueChange(v as TitleScope)
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih lingkup jabatan" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Lingkup Jabatan</SelectLabel>
          {allowEmpty && (
            <SelectItem value={ALL_VALUE}>Semua lingkup jabatan</SelectItem>
          )}
          <SelectItem value={TitleScope.faculty}>Fakultas</SelectItem>
          <SelectItem value={TitleScope.program}>Program Studi</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
