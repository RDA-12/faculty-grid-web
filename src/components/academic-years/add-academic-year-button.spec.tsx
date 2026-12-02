import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddAcademicYearButton from './add-academic-year-button'

vi.mock('@/lib/academic-years/academic-years.action', () => ({
  createAcademicYearAction: vi.fn(),
  updateAcademicYearAction: vi.fn(),
}))

vi.mock('@/lib/terms/terms.action', () => ({
  createTermAction: vi.fn(),
}))

describe('AddAcademicYearButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should shows add button', () => {
      render(<AddAcademicYearButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should shows AcademicYearForm when pressed', async () => {
      const { user } = render(<AddAcademicYearButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah tahun akademik/i)).toBeVisible()
      expect(screen.getByTestId('AcademicYearForm')).toBeVisible()
    })

    it('allows interaction with AcademicYearForm', async () => {
      const { user } = render(<AddAcademicYearButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const inputEl = screen.getByLabelText(/nama tahun akademik/i)
      await user.type(inputEl, '2026/2027')
      expect(inputEl).toHaveValue('2026/2027')
    })
  })
})
