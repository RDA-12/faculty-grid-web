import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import BuildingsTable from './buildings-table'
import type { Building } from '@/lib/buildings/building.types'

describe('BuildingsTable', () => {
  const buildings: Building[] = Array.from({ length: 10 }, (_, index) => ({
    id: `${index}`,
    name: `Gedung ${index}`,
  }))

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<BuildingsTable buildings={buildings} />)

      expect(
        screen.getByRole('columnheader', {
          name: /nama gedung/i,
        }),
      ).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
    })

    it('should shows correct data', () => {
      render(<BuildingsTable buildings={buildings} />)

      for (const building of buildings) {
        const row = screen.getByRole('row', {
          name: new RegExp(building.name, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: building.name }),
        ).toBeInTheDocument()
      }
    })

    it('should shows empty text when buildings is empty', () => {
      render(<BuildingsTable buildings={[]} />)

      expect(
        screen.getByText('Belum ada gedung yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each building actions', () => {
      render(<BuildingsTable buildings={buildings} />)

      for (const building of buildings) {
        expect(
          screen.getByRole('button', { name: new RegExp(building.name, 'i') }),
        ).toBeVisible()
      }
    })
  })
})
