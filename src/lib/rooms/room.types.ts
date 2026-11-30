export enum RoomType {
  classroom = 'classroom',
  lab = 'lab',
  auditorium = 'auditorium',
  office = 'office',
  general = 'general',
}

export type Room = {
  id: string
  name: string
  buildingId: string
  type: RoomType
}
