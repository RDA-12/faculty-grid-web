import { RoomType } from '@/lib/rooms/room.types'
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

type RoomTypeSelectorProps = {
  id?: string
  value?: RoomType
  onValueChange?: (type?: RoomType) => void
  allowEmpty?: boolean
}

export default function RoomTypeSelector({
  id,
  value,
  onValueChange,
  allowEmpty = false,
}: RoomTypeSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        if (!onValueChange) return
        if (allowEmpty && v === ALL_VALUE) {
          onValueChange(undefined)
          return
        }
        onValueChange(v as RoomType)
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih jenis ruangan" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Jenis Ruangan</SelectLabel>
          {allowEmpty && (
            <SelectItem value={ALL_VALUE}>Semua jenis ruangan</SelectItem>
          )}
          <SelectItem value={RoomType.classroom}>Ruang Kelas</SelectItem>
          <SelectItem value={RoomType.lab}>Laboratorium</SelectItem>
          <SelectItem value={RoomType.auditorium}>Auditorium</SelectItem>
          <SelectItem value={RoomType.office}>Ruang Kantor</SelectItem>
          <SelectItem value={RoomType.general}>Umum</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
