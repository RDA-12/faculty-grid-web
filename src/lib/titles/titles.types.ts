export enum TitleScope {
  program = 'program',
  faculty = 'faculty',
}

export type Title = {
  id: string
  name: string
  scope: TitleScope
}
