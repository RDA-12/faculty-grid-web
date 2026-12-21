import { describe, expect, it } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import TitleScopeSelector from './title-scope-selector'
import { TitleScope } from '@/lib/titles/titles.types'

describe('TitleScopeSelector', () => {
  const labels = ['Fakultas', 'Program Studi']

  describe('Render', () => {
    it('should render the select and all its options', async () => {
      const { user } = render(<TitleScopeSelector />)

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)

      for (const v of labels) {
        expect(screen.getByRole('option', { name: v })).toBeVisible()
      }
    })

    it('should render with controlled value', () => {
      render(<TitleScopeSelector value={TitleScope.program} />)

      expect(screen.getByText('Program Studi')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should call onValueChange when a title scope is selected', async () => {
      let lastValue: TitleScope | undefined
      const { user } = render(
        <TitleScopeSelector
          onValueChange={(v) => {
            lastValue = v
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      expect(selectEl).toBeVisible()

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[0] }))
      expect(lastValue).toBe(TitleScope.faculty)

      await user.click(selectEl)
      await user.click(screen.getByRole('option', { name: labels[1] }))
      expect(lastValue).toBe(TitleScope.program)
    })

    it('should allow clearing selection to undefined when allowEmpty is true', async () => {
      const values: Array<TitleScope | undefined> = []
      const { user } = render(
        <TitleScopeSelector
          allowEmpty
          value={TitleScope.faculty}
          onValueChange={(v) => {
            values.push(v)
          }}
        />,
      )

      const selectEl = screen.getByRole('combobox', { hidden: true })
      await user.click(selectEl)
      await user.click(
        screen.getByRole('option', { name: 'Semua lingkup jabatan' }),
      )

      expect(values).toEqual([undefined])
    })
  })
})
