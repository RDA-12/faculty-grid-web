import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddStaffButton from './add-staff-button'

vi.mock('@/lib/staff/staff.action', () => ({
  createStaffAction: vi.fn(),
  updateStaffAction: vi.fn(),
}))

vi.mock('@/lib/faculties/faculties.hook', () => ({
  useFaculties: vi.fn().mockReturnValue({
    faculties: {
      data: [{ id: 'faculty-1', name: 'Fakultas Teknik' }],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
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
  }),
  useProgram: vi.fn().mockReturnValue({
    program: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

vi.mock('@/lib/rank/rank.hook', () => ({
  useRanks: vi.fn().mockReturnValue({
    ranks: {
      data: [],
      pagination: { page: 1, pageSize: 5, total: 0 },
    },
  }),
  useRank: vi.fn().mockReturnValue({
    rank: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

vi.mock('@/lib/functional-titles/functional-titles.hook', () => ({
  useFunctionalTitles: vi.fn().mockReturnValue({
    functionalTitles: {
      data: [],
      pagination: { page: 1, pageSize: 5, total: 0 },
    },
  }),
  useFunctionalTitle: vi.fn().mockReturnValue({
    functionalTitle: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('AddStaffButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should show add button', () => {
      render(<AddStaffButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should show StaffForm when pressed', async () => {
      const { user } = render(<AddStaffButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah tenaga kependidikan/i)).toBeVisible()
      expect(screen.getByTestId('StaffForm')).toBeVisible()
    })

    it('allows interaction with StaffForm', async () => {
      const { user } = render(<AddStaffButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const nameInput = screen.getByLabelText(/nama lengkap/i)
      await user.type(nameInput, 'Siti Rahayu')
      expect(nameInput).toHaveValue('Siti Rahayu')
    })
  })
})
