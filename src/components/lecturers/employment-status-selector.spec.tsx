import { describe, expect, it } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import EmploymentStatusSelector from './employment-status-selector'
import { EmploymentStatus } from '@/lib/utils'

describe('EmploymentStatusSelector', () => {
  const labels = ['ASN', 'Militer', 'Kontrak']

  describe('Render', () => {
    it('should render the select and all its options', async () => {
      const { user } = render(<EmploymentStatusSelector />)

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)

      for (const v of labels) {
        expect(screen.getByRole('option', { name: v })).toBeVisible()
      }
    })

    it('should render with controlled value', () => {
      render(<EmploymentStatusSelector value={EmploymentStatus.contract} />)

      expect(screen.getByText('Kontrak')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should call onValueChange when an employment status is selected', async () => {
      let lastValue: EmploymentStatus | undefined
      const { user } = render(
        <EmploymentStatusSelector
          onValueChange={(v) => {
            lastValue = v
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[0] }))
      expect(lastValue).toBe(EmploymentStatus.asn)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[1] }))
      expect(lastValue).toBe(EmploymentStatus.military)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[2] }))
      expect(lastValue).toBe(EmploymentStatus.contract)
    })

    it('should allow clearing selection to undefined when allowEmpty is true', async () => {
      const values: Array<EmploymentStatus | undefined> = []
      const { user } = render(
        <EmploymentStatusSelector
          allowEmpty
          value={EmploymentStatus.asn}
          onValueChange={(v) => {
            values.push(v)
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      await user.click(selectEl)
      await user.click(
        screen.getByRole('option', { name: 'Semua status kepegawaian' }),
      )

      expect(values).toEqual([undefined])
    })
  })
})
