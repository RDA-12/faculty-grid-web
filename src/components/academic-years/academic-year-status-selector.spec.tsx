import { describe, expect, it } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AcademicYearStatusSelector from './academic-year-status-selector'
import { AcademicYearStatus } from '@/lib/academic-years/academic-year.types'

describe('AcademicYearStatusSelector', () => {
  const labels = ['Direncanakan', 'Aktif', 'Diarsipkan']

  describe('Render', () => {
    it('should render the select and all its options', async () => {
      const { user } = render(<AcademicYearStatusSelector />)

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)

      for (const label of labels) {
        expect(screen.getByRole('option', { name: label })).toBeVisible()
      }
    })

    it('should render with controlled value', () => {
      render(<AcademicYearStatusSelector value={AcademicYearStatus.planned} />)

      expect(screen.getByText('Direncanakan')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should call onValueChange when an academic year status is selected', async () => {
      let lastValue: AcademicYearStatus | undefined
      const { user } = render(
        <AcademicYearStatusSelector
          onValueChange={(v) => {
            lastValue = v
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[0] }))
      expect(lastValue).toBe(AcademicYearStatus.planned)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[1] }))
      expect(lastValue).toBe(AcademicYearStatus.active)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[2] }))
      expect(lastValue).toBe(AcademicYearStatus.archived)
    })

    it('should allow clearing selection to undefined when allowEmpty is true', async () => {
      const values: Array<AcademicYearStatus | undefined> = []
      const { user } = render(
        <AcademicYearStatusSelector
          allowEmpty
          value={AcademicYearStatus.active}
          onValueChange={(v) => {
            values.push(v)
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      await user.click(selectEl)
      await user.click(
        screen.getByRole('option', { name: 'Semua status tahun akademik' }),
      )

      expect(values).toEqual([undefined])
    })
  })
})
