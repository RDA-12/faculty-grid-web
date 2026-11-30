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

type RoomTypeSelectorProps = {
  id?: string
  value?: RoomType
  onValueChange?: (type?: RoomType) => void
}

export default function RoomTypeSelector({
  id,
  value,
  onValueChange,
}: RoomTypeSelectorProps) {
  return (
    <Select
      value={value ?? ''}
      onValueChange={(v) => {
        const val = v as RoomType
        if (onValueChange) {
          onValueChange(val)
        }
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Pilih jenis ruangan" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Jenis Ruangan</SelectLabel>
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
