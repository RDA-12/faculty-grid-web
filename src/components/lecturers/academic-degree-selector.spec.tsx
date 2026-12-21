import { describe, expect, it } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AcademicDegreeSelector from './academic-degree-selector'
import { AcademicDegree } from '@/lib/utils'

describe('AcademicDegreeSelector', () => {
  const labels = ['S1 - Sarjana', 'S2 - Magister', 'S3 - Doktor']

  describe('Render', () => {
    it('should render the select and all its options', async () => {
      const { user } = render(<AcademicDegreeSelector />)

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)

      for (const v of labels) {
        expect(screen.getByRole('option', { name: v })).toBeVisible()
      }
    })

    it('should render with controlled value', () => {
      render(<AcademicDegreeSelector value={AcademicDegree.doctorate} />)

      expect(screen.getByText('S3 - Doktor')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should call onValueChange when an academic degree is selected', async () => {
      let lastValue: AcademicDegree | undefined
      const { user } = render(
        <AcademicDegreeSelector
          onValueChange={(v) => {
            lastValue = v
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[0] }))
      expect(lastValue).toBe(AcademicDegree.bachelor)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[1] }))
      expect(lastValue).toBe(AcademicDegree.master)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[2] }))
      expect(lastValue).toBe(AcademicDegree.doctorate)
    })

    it('should allow clearing selection to undefined when allowEmpty is true', async () => {
      const values: Array<AcademicDegree | undefined> = []
      const { user } = render(
        <AcademicDegreeSelector
          allowEmpty
          value={AcademicDegree.bachelor}
          onValueChange={(v) => {
            values.push(v)
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      await user.click(selectEl)
      await user.click(
        screen.getByRole('option', { name: 'Semua pendidikan terakhir' }),
      )

      expect(values).toEqual([undefined])
    })
  })
})
