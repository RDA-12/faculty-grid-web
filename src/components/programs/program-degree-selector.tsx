import { ProgramDegreeLevel } from '@/lib/programs/program.types'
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

type ProgramDegreeSelectorProps = {
  id?: string
  value?: ProgramDegreeLevel
  onValueChange?: (degreeLevel?: ProgramDegreeLevel) => void
  allowEmpty?: boolean
}

export default function ProgramDegreeSelector({
  id,
  value,
  onValueChange,
  allowEmpty = false,
}: ProgramDegreeSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        if (!onValueChange) return
        if (allowEmpty && v === ALL_VALUE) {
          onValueChange(undefined)
          return
        }
        onValueChange(v as ProgramDegreeLevel)
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih tingkat pendidikan" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Tingkat Pendidikan</SelectLabel>
          {allowEmpty && (
            <SelectItem value={ALL_VALUE}>Semua tingkat pendidikan</SelectItem>
          )}
          <SelectItem value="bachelor">S1 - Sarjana</SelectItem>
          <SelectItem value="master">S2 - Magister</SelectItem>
          <SelectItem value="doctorate">S3 - Doktor</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
