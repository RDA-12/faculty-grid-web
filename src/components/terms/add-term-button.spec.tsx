import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddTermButton from './add-term-button'

vi.mock('@/lib/terms/terms.action', () => ({
  createTermAction: vi.fn(),
  updateTermAction: vi.fn(),
}))

vi.mock('@/lib/academic-years/academic-years.hook', () => ({
  useAcademicYears: vi.fn().mockReturnValue({
    academicYears: {
      data: [
        {
          id: 'ay-1',
          name: '2026/2027',
          startDate: '2026-08-01',
          endDate: '2027-07-31',
          status: 'planned',
        },
        {
          id: 'ay-2',
          name: '2025/2026',
          startDate: '2025-08-01',
          endDate: '2026-07-31',
          status: 'active',
        },
      ],
      pagination: { page: 1, pageSize: 10, total: 2 },
    },
  }),
  useAcademicYear: vi.fn().mockReturnValue({
    academicYear: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('AddTermButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should show add button', () => {
      render(<AddTermButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should show TermForm when pressed', async () => {
      const { user } = render(<AddTermButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah semester/i)).toBeVisible()
      expect(screen.getByTestId('TermForm')).toBeVisible()
    })

    it('allows interaction with TermForm', async () => {
      const { user } = render(<AddTermButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih tahun akademik',
      })
      await user.click(comboboxEl)
      await user.click(screen.getByRole('option', { name: '2025/2026' }))
      expect(comboboxEl).toHaveValue('2025/2026')
      expect(screen.getByRole('dialog')).toBeVisible()

      const inputEl = screen.getByLabelText(/nama semester/i)
      await user.type(inputEl, 'Semester Ganjil')
      expect(inputEl).toHaveValue('Semester Ganjil')
    })
  })
})
