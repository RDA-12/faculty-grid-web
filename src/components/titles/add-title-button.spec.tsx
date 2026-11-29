import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddTitleButton from './add-title-button'

vi.mock('@/lib/titles/titles.action', () => ({
  createTitleAction: vi.fn(),
  updateTitleAction: vi.fn(),
}))

describe('AddTitleButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should show add button', () => {
      render(<AddTitleButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should show TitleForm when pressed', async () => {
      const { user } = render(<AddTitleButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah jabatan struktural/i)).toBeVisible()
      expect(screen.getByTestId('TitleForm')).toBeVisible()
    })

    it('allows interaction with TitleForm', async () => {
      const { user } = render(<AddTitleButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const selectEl = screen.getByRole('combobox')
      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: 'Fakultas' }))
      expect(screen.getAllByText('Fakultas').length).toBeGreaterThan(0)
      expect(screen.getByRole('dialog')).toBeVisible()

      const inputEl = screen.getByLabelText(/nama jabatan/i)
      await user.type(inputEl, 'Dekan')
      expect(inputEl).toHaveValue('Dekan')
    })
  })
})
