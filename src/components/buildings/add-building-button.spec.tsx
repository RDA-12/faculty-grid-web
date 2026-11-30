import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddBuildingButton from './add-building-button'

vi.mock('@/lib/buildings/buildings.action', () => ({
  createBuildingAction: vi.fn(),
  updateBuildingAction: vi.fn(),
}))

describe('AddBuildingButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should shows add button', () => {
      render(<AddBuildingButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should shows BuildingForm when pressed', async () => {
      const { user } = render(<AddBuildingButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah gedung/i)).toBeVisible()
      expect(screen.getByTestId('BuildingForm')).toBeVisible()
    })

    it('allows interaction with BuildingForm', async () => {
      const { user } = render(<AddBuildingButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const inputEl = screen.getByLabelText(/nama/i)
      await user.type(inputEl, 'name')
      expect(inputEl).toHaveValue('name')
    })
  })
})
