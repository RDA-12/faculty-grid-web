import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddUserButton from './add-user-button'

vi.mock('@/lib/users/users.action', () => ({
  createUserAction: vi.fn(),
}))

vi.mock('@/lib/faculties/faculties.hook', () => ({
  useFaculties: vi.fn().mockReturnValue({
    faculties: {
      data: [
        {
          id: 'faculty-1',
          name: 'Fakultas Teknik',
          shortName: 'FT',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
  useFaculty: vi.fn().mockReturnValue({
    faculty: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn().mockReturnValue({
    programs: {
      data: [
        {
          id: 'program-1',
          name: 'Sistem Informasi',
          facultyId: 'faculty-1',
          degreeLevel: 'bachelor',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
  useProgram: vi.fn().mockReturnValue({
    program: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('AddUserButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should shows add button', () => {
      render(<AddUserButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should shows UserForm when pressed', async () => {
      const { user } = render(<AddUserButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah pengguna/i)).toBeVisible()
      expect(screen.getByTestId('UserForm')).toBeVisible()
    })

    it('allows interaction with UserForm', async () => {
      const { user } = render(<AddUserButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const inputEl = screen.getByLabelText(/^nama$/i)
      await user.type(inputEl, 'Admin Uni')
      expect(inputEl).toHaveValue('Admin Uni')
    })
  })
})
