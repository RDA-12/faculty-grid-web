import { describe, expect, it } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import TermStatusSelector from './term-status-selector'
import { TermStatus } from '@/lib/terms/term.types'

describe('TermStatusSelector', () => {
  const labels = ['Direncanakan', 'Aktif', 'Diarsipkan']

  describe('Render', () => {
    it('should render the select and all its options', async () => {
      const { user } = render(<TermStatusSelector />)

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)

      for (const label of labels) {
        expect(screen.getByRole('option', { name: label })).toBeVisible()
      }
    })

    it('should render with controlled value', () => {
      render(<TermStatusSelector value={TermStatus.planned} />)

      expect(screen.getByText('Direncanakan')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should call onValueChange when a term status is selected', async () => {
      let lastValue: TermStatus | undefined
      const { user } = render(
        <TermStatusSelector
          onValueChange={(v) => {
            lastValue = v
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[0] }))
      expect(lastValue).toBe(TermStatus.planned)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[1] }))
      expect(lastValue).toBe(TermStatus.active)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[2] }))
      expect(lastValue).toBe(TermStatus.archived)
    })

    it('should allow clearing selection to undefined when allowEmpty is true', async () => {
      const values: Array<TermStatus | undefined> = []
      const { user } = render(
        <TermStatusSelector
          allowEmpty
          value={TermStatus.active}
          onValueChange={(v) => {
            values.push(v)
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      await user.click(selectEl)
      await user.click(
        screen.getByRole('option', { name: 'Semua status semester' }),
      )

      expect(values).toEqual([undefined])
    })
  })
})
