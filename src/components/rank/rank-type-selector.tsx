import { RankType } from '@/lib/rank/rank.types'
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

type RankTypeSelectorProps = {
  id?: string
  value?: RankType
  onValueChange?: (type?: RankType) => void
  allowEmpty?: boolean
}

export default function RankTypeSelector({
  id,
  value,
  onValueChange,
  allowEmpty = false,
}: RankTypeSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        if (!onValueChange) return
        if (allowEmpty && v === ALL_VALUE) {
          onValueChange(undefined)
          return
        }
        onValueChange(v as RankType)
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih jenis pangkat/golongan" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Jenis Pangkat/Golongan</SelectLabel>
          {allowEmpty && (
            <SelectItem value={ALL_VALUE}>
              Semua jenis pangkat/golongan
            </SelectItem>
          )}
          <SelectItem value={RankType.asn}>ASN</SelectItem>
          <SelectItem value={RankType.military}>Militer</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
