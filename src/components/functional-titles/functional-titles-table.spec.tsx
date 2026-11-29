import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import FunctionalTitlesTable from './functional-titles-table'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'

describe('FunctionalTitlesTable', () => {
  const functionalTitles: FunctionalTitle[] = Array.from(
    { length: 10 },
    (_, index) => ({
      id: `${index}`,
      name: `functional title ${index}`,
    }),
  )

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<FunctionalTitlesTable functionalTitles={functionalTitles} />)

      expect(
        screen.getByRole('columnheader', {
          name: /nama jabatan fungsional/i,
        }),
      ).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
    })

    it('should shows correct data', () => {
      render(<FunctionalTitlesTable functionalTitles={functionalTitles} />)

      for (const ft of functionalTitles) {
        const row = screen.getByRole('row', { name: new RegExp(ft.name, 'i') })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: ft.name }),
        ).toBeInTheDocument()
      }
    })

    it('should shows empty text when functionalTitles is empty', () => {
      render(<FunctionalTitlesTable functionalTitles={[]} />)

      expect(
        screen.getByText('Belum ada jabatan fungsional yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each functional title actions', () => {
      render(<FunctionalTitlesTable functionalTitles={functionalTitles} />)

      for (const ft of functionalTitles) {
        expect(
          screen.getByRole('button', { name: new RegExp(ft.name, 'i') }),
        ).toBeVisible()
      }
    })
  })
})
