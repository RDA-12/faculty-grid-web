export enum Role {
  admin = 'admin',
  adminFaculty = 'admin-faculty',
  adminProgram = 'admin-program',
}

export type UserRole = {
  role: Role
  facultyId?: string | null
  programId?: string | null
}

export type User = {
  id: string
  name: string
  email: string
  roles: UserRole[]
}
