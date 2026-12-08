import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddLecturerButton from './add-lecturer-button'
import { LecturerType } from '@/lib/lecturers/lecturer.types'

vi.mock('@/lib/lecturers/lecturers.action', () => ({
  createLecturerAction: vi.fn(),
  updateLecturerAction: vi.fn(),
}))

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn().mockReturnValue({
    programs: {
      data: [],
      pagination: { page: 1, pageSize: 5, total: 0 },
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

describe('AddLecturerButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should show add button', () => {
      render(<AddLecturerButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should show LecturerForm when pressed', async () => {
      const { user } = render(<AddLecturerButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah dosen/i)).toBeVisible()
      expect(screen.getByTestId('LecturerForm')).toBeVisible()
    })

    it('allows interaction with LecturerForm', async () => {
      const { user } = render(<AddLecturerButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const nameInputEl = screen.getByLabelText(/nama lengkap/i)
      await user.type(nameInputEl, 'Budi Santoso')
      expect(nameInputEl).toHaveValue('Budi Santoso')
    })

    it('should show guest dialog title and guest LecturerForm when lecturerType is guest', async () => {
      const { user } = render(
        <AddLecturerButton lecturerType={LecturerType.guest} />,
      )

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah dosen tamu/i)).toBeVisible()
      expect(screen.queryByLabelText(/program studi/i)).not.toBeInTheDocument()
    })
  })
})
