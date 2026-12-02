import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import TermsTable from './terms-table'
import { TermStatus, type Term } from '@/lib/terms/term.types'

describe('TermsTable', () => {
  const TERM_STATUS_LABELS: Record<TermStatus, string> = {
    [TermStatus.planned]: 'Direncanakan',
    [TermStatus.active]: 'Aktif',
    [TermStatus.archived]: 'Diarsipkan',
  }

  const terms: Term[] = [
    {
      id: '0',
      academicYearId: 'ay-0',
      name: 'Semester Ganjil 2025/2026',
      startDate: '2025-08-01',
      endDate: '2025-12-31',
      status: TermStatus.planned,
    },
    {
      id: '1',
      academicYearId: 'ay-1',
      name: 'Semester Genap 2025/2026',
      startDate: '2026-01-15',
      endDate: '2026-06-30',
      status: TermStatus.active,
    },
    {
      id: '2',
      academicYearId: 'ay-2',
      name: 'Semester Pendek 2025/2026',
      startDate: '2026-07-01',
      endDate: '2026-07-31',
      status: TermStatus.archived,
    },
  ]

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<TermsTable terms={terms} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /nama semester/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /tanggal mulai/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /tanggal selesai/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /status/i }),
      ).toBeVisible()
    })

    it('should shows correct data with formatted Indonesian dates and status labels', () => {
      render(<TermsTable terms={terms} />)

      const expectedDates = [
        { start: '1 Agu 2025', end: '31 Des 2025' },
        { start: '15 Jan 2026', end: '30 Jun 2026' },
        { start: '1 Jul 2026', end: '31 Jul 2026' },
      ]

      terms.forEach((term, index) => {
        const row = screen.getByRole('row', {
          name: new RegExp(term.name, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: term.name }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: expectedDates[index]!.start }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: expectedDates[index]!.end }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', {
            name: TERM_STATUS_LABELS[term.status],
          }),
        ).toBeInTheDocument()
      })
    })

    it('should shows empty text when terms is empty', () => {
      render(<TermsTable terms={[]} />)

      expect(
        screen.getByText('Belum ada semester yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each term actions', () => {
      render(<TermsTable terms={terms} />)

      for (const term of terms) {
        expect(
          screen.getByRole('button', {
            name: new RegExp(term.name, 'i'),
          }),
        ).toBeVisible()
      }
    })
  })
})
