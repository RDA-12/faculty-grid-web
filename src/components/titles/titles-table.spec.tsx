import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import TitlesTable from './titles-table'
import { TitleScope, type Title } from '@/lib/titles/titles.types'

const TITLE_SCOPE_LABELS: Record<TitleScope, string> = {
  [TitleScope.faculty]: 'Fakultas',
  [TitleScope.program]: 'Program Studi',
}

describe('TitlesTable', () => {
  const titleScopes = [TitleScope.faculty, TitleScope.program]
  const titles: Title[] = Array.from({ length: 10 }, (_, index) => ({
    id: `${index}`,
    name: `title ${index}`,
    scope: titleScopes[index % titleScopes.length],
  }))

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<TitlesTable titles={titles} />)

      expect(
        screen.getByRole('columnheader', { name: /nama jabatan/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /lingkup jabatan/i }),
      ).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
    })

    it('should shows correct data', () => {
      render(<TitlesTable titles={titles} />)

      for (const t of titles) {
        const row = screen.getByRole('row', { name: new RegExp(t.name, 'i') })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: t.name }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', {
            name: TITLE_SCOPE_LABELS[t.scope],
          }),
        ).toBeInTheDocument()
      }
    })

    it('should shows empty text when titles is empty', () => {
      render(<TitlesTable titles={[]} />)

      expect(
        screen.getByText('Belum ada jabatan struktural yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each title actions', () => {
      render(<TitlesTable titles={titles} />)

      for (const t of titles) {
        expect(
          screen.getByRole('button', { name: new RegExp(t.name, 'i') }),
        ).toBeVisible()
      }
    })
  })
})
