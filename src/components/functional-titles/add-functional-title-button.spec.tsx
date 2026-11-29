import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddFunctionalTitleButton from './add-functional-title-button'

vi.mock('@/lib/functional-titles/functional-titles.action', () => ({
  createFunctionalTitleAction: vi.fn(),
  updateFunctionalTitleAction: vi.fn(),
}))

describe('AddFunctionalTitleButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should show add button', () => {
      render(<AddFunctionalTitleButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should show FunctionalTitleForm when pressed', async () => {
      const { user } = render(<AddFunctionalTitleButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah jabatan fungsional/i)).toBeVisible()
      expect(screen.getByTestId('FunctionalTitleForm')).toBeVisible()
    })

    it('allows interaction with FunctionalTitleForm', async () => {
      const { user } = render(<AddFunctionalTitleButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const inputEl = screen.getByLabelText(/nama jabatan fungsional/i)
      await user.type(inputEl, 'Lektor')
      expect(inputEl).toHaveValue('Lektor')
    })
  })
})
