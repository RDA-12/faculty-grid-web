import { describe, expect, it } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import CohortStatusSelector from './cohort-status-selector'
import { CohortStatus } from '@/lib/cohorts/cohort.types'

describe('CohortStatusSelector', () => {
  const labels = ['Aktif', 'Lulus']

  describe('Render', () => {
    it('should render the select and all its options', async () => {
      const { user } = render(<CohortStatusSelector />)

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)

      for (const label of labels) {
        expect(screen.getByRole('option', { name: label })).toBeVisible()
      }
    })

    it('should render with controlled value', () => {
      render(<CohortStatusSelector value={CohortStatus.active} />)

      expect(screen.getByText('Aktif')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should call onValueChange when a cohort status is selected', async () => {
      let lastValue: CohortStatus | undefined
      const { user } = render(
        <CohortStatusSelector
          onValueChange={(v) => {
            lastValue = v
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[0] }))
      expect(lastValue).toBe(CohortStatus.active)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[1] }))
      expect(lastValue).toBe(CohortStatus.graduated)
    })

    it('should allow clearing selection to undefined when allowEmpty is true', async () => {
      const values: Array<CohortStatus | undefined> = []
      const { user } = render(
        <CohortStatusSelector
          allowEmpty
          value={CohortStatus.active}
          onValueChange={(v) => {
            values.push(v)
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      await user.click(selectEl)
      await user.click(
        screen.getByRole('option', { name: 'Semua status angkatan' }),
      )

      expect(values).toEqual([undefined])
    })
  })
})
