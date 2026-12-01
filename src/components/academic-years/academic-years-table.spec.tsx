import { describe, expect, it } from 'vitest'
import { render, screen, within } from '../../../test/rtl-helper'
import AcademicYearsTable from './academic-years-table'
import {
  AcademicYearStatus,
  type AcademicYear,
} from '@/lib/academic-years/academic-year.types'

describe('AcademicYearsTable', () => {
  const ACADEMIC_YEAR_STATUS_LABELS: Record<AcademicYearStatus, string> = {
    [AcademicYearStatus.planned]: 'Direncanakan',
    [AcademicYearStatus.active]: 'Aktif',
    [AcademicYearStatus.archived]: 'Diarsipkan',
  }

  const statuses = Object.values(AcademicYearStatus)
  const academicYears: AcademicYear[] = Array.from(
    { length: 3 },
    (_, index) => ({
      id: `${index}`,
      name: `${2025 + index}/${2026 + index}`,
      startDate: `${2025 + index}-08-01`,
      endDate: `${2026 + index}-07-31`,
      status: statuses[index % statuses.length]!,
    }),
  )

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<AcademicYearsTable academicYears={academicYears} />)

      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /nama tahun akademik/i }),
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
      render(<AcademicYearsTable academicYears={academicYears} />)

      const expectedDates = [
        { start: '1 Agu 2025', end: '31 Jul 2026' },
        { start: '1 Agu 2026', end: '31 Jul 2027' },
        { start: '1 Agu 2027', end: '31 Jul 2028' },
      ]

      academicYears.forEach((academicYear, index) => {
        const row = screen.getByRole('row', {
          name: new RegExp(academicYear.name, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: academicYear.name }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: expectedDates[index]!.start }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: expectedDates[index]!.end }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', {
            name: ACADEMIC_YEAR_STATUS_LABELS[academicYear.status],
          }),
        ).toBeInTheDocument()
      })
    })

    it('should shows empty text when academicYears is empty', () => {
      render(<AcademicYearsTable academicYears={[]} />)

      expect(
        screen.getByText('Belum ada tahun akademik yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each academic year actions', () => {
      render(<AcademicYearsTable academicYears={academicYears} />)

      for (const academicYear of academicYears) {
        expect(
          screen.getByRole('button', {
            name: new RegExp(academicYear.name, 'i'),
          }),
        ).toBeVisible()
      }
    })
  })
})
