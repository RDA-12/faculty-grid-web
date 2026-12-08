import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddCohortButton from './add-cohort-button'

vi.mock('@/lib/cohorts/cohorts.action', () => ({
  createCohortAction: vi.fn(),
}))

describe('AddCohortButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should show add button', () => {
      render(<AddCohortButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should show CohortForm when pressed', async () => {
      const { user } = render(<AddCohortButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah angkatan/i)).toBeVisible()
      expect(screen.getByTestId('CohortForm')).toBeVisible()
    })

    it('allows interaction with CohortForm', async () => {
      const { user } = render(<AddCohortButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const nameInput = screen.getByLabelText(/nama angkatan/i)
      await user.type(nameInput, 'Angkatan 2026')
      expect(nameInput).toHaveValue('Angkatan 2026')

      const entryYearInput = screen.getByLabelText(/tahun masuk/i)
      await user.type(entryYearInput, '2026')
      expect(entryYearInput).toHaveValue(2026)
    })
  })
})
