import { describe, expect, it } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import StaffUnitSelector from './staff-unit-selector'
import { StaffUnitScope } from '@/lib/staff/staff.schema'

describe('StaffUnitSelector', () => {
  const labels = ['Universitas', 'Fakultas', 'Program Studi']

  describe('Render', () => {
    it('should render the select and all its options', async () => {
      const { user } = render(<StaffUnitSelector />)

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)

      for (const label of labels) {
        expect(screen.getByRole('option', { name: label })).toBeVisible()
      }
    })

    it('should render with controlled value', () => {
      render(
        <StaffUnitSelector
          ariaLabel="Unit Kerja"
          value={StaffUnitScope.university}
        />,
      )

      expect(
        screen.getByRole('combobox', { name: 'Unit Kerja' }),
      ).toHaveTextContent('Universitas')
    })

    it('should render only allowedScopes and respect disabled state', async () => {
      const { user } = render(
        <StaffUnitSelector
          ariaLabel="Unit Kerja"
          allowedScopes={[StaffUnitScope.faculty, StaffUnitScope.program]}
        />,
      )

      await user.click(screen.getByRole('combobox', { name: 'Unit Kerja' }))
      expect(
        screen.queryByRole('option', { name: 'Universitas' }),
      ).not.toBeInTheDocument()
      expect(screen.getByRole('option', { name: 'Fakultas' })).toBeVisible()
      expect(
        screen.getByRole('option', { name: 'Program Studi' }),
      ).toBeVisible()
    })

    it('should disable trigger when disabled is true', () => {
      render(
        <StaffUnitSelector
          ariaLabel="Unit Kerja"
          value={StaffUnitScope.program}
          disabled={true}
        />,
      )

      expect(
        screen.getByRole('combobox', { name: 'Unit Kerja' }),
      ).toBeDisabled()
    })
  })

  describe('Interactions', () => {
    it('should call onValueChange when a unit scope is selected', async () => {
      let lastValue: StaffUnitScope | undefined
      const { user } = render(
        <StaffUnitSelector
          onValueChange={(v) => {
            lastValue = v
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[0] }))
      expect(lastValue).toBe(StaffUnitScope.university)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[1] }))
      expect(lastValue).toBe(StaffUnitScope.faculty)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[2] }))
      expect(lastValue).toBe(StaffUnitScope.program)
    })
  })
})
