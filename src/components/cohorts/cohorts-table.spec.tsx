import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import CohortsTable from './cohorts-table'
import { CohortStatus, type Cohort } from '@/lib/cohorts/cohort.types'

describe('CohortsTable', () => {
  const cohorts: Cohort[] = [
    {
      id: 'cohort-1',
      name: 'Angkatan 2026',
      entryYear: 2026,
      status: CohortStatus.active,
    },
    {
      id: 'cohort-2',
      name: 'Angkatan 2022',
      entryYear: 2022,
      status: CohortStatus.graduated,
    },
  ]

  describe('Render', () => {
    it('should show correct headers', () => {
      render(<CohortsTable cohorts={cohorts} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /nama angkatan/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /tahun masuk/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /status/i }),
      ).toBeVisible()
    })

    it('should show correct data', () => {
      render(<CohortsTable cohorts={cohorts} />)

      const rows = screen.getAllByRole('row').slice(1)
      expect(rows).toHaveLength(2)

      const firstRow = rows[0]
      expect(within(firstRow).getByRole('cell', { name: '1' })).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'Angkatan 2026' }),
      ).toBeVisible()
      expect(within(firstRow).getByRole('cell', { name: '2026' })).toBeVisible()
      expect(
        within(firstRow).getByRole('cell', { name: 'Aktif' }),
      ).toBeVisible()

      const secondRow = rows[1]
      expect(within(secondRow).getByRole('cell', { name: '2' })).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'Angkatan 2022' }),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: '2022' }),
      ).toBeVisible()
      expect(
        within(secondRow).getByRole('cell', { name: 'Lulus' }),
      ).toBeVisible()
    })

    it('should show empty state when no cohorts', () => {
      render(<CohortsTable cohorts={[]} />)

      expect(
        screen.getByText('Belum ada angkatan yang ditambahkan'),
      ).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should show Lihat detail link pointing to cohort detail page', async () => {
      const { user } = render(<CohortsTable cohorts={cohorts} />)

      await user.click(
        screen.getByRole('button', {
          name: 'Aksi Angkatan 2026',
        }),
      )

      const detailLink = screen.getByRole('menuitem', {
        name: /lihat detail/i,
      })
      expect(detailLink).toHaveAttribute('href', '/dashboard/cohorts/cohort-1')
    })
  })
})
