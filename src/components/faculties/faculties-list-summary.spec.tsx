import { describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '../../../test/rtl-helper'
import FacultiesListSummary from './faculties-list-summary'
import {
  getFacultyReportQuery,
  type GetFacultyReportQueryResult,
} from '@/lib/reports/reports.query'
import type { FacultyReport } from '@/lib/reports/report.types'
import { internalError } from '../../../test/mock/http-response/common.response'

const sampleReport: FacultyReport = {
  totalFaculties: 5,
  totalPrograms: 12,
  totalInternalLecturers: 48,
  totalStaff: 20,
}

vi.mock('@/lib/reports/reports.query', () => ({
  getFacultyReportQuery: vi.fn().mockResolvedValue({
    data: {
      totalFaculties: 5,
      totalPrograms: 12,
      totalInternalLecturers: 48,
      totalStaff: 20,
    },
  }),
}))

function expectMetricCard(label: string, expectedValue: string) {
  const cardEl = screen.getByText(label).closest('[data-slot="card"]')
  expect(cardEl).not.toBeNull()
  expect(cardEl).toBeVisible()
  expect(within(cardEl as HTMLElement).getByText(expectedValue)).toBeVisible()
}

describe('FacultiesListSummary', () => {
  describe('Render', () => {
    it('should render all summary metric cards with initialData without fetching', () => {
      render(<FacultiesListSummary initialData={{ data: sampleReport }} />)

      expectMetricCard('Total fakultas', '5')
      expectMetricCard('Total program studi', '12')
      expectMetricCard('Total dosen', '48')
      expectMetricCard('Total staff', '20')
      expect(getFacultyReportQuery).not.toHaveBeenCalled()
    })

    it('should render zero values instead of empty state when report metrics are 0', () => {
      render(
        <FacultiesListSummary
          initialData={{
            data: {
              totalFaculties: 0,
              totalPrograms: 0,
              totalInternalLecturers: 0,
              totalStaff: 0,
            },
          }}
        />,
      )

      expectMetricCard('Total fakultas', '0')
      expectMetricCard('Total program studi', '0')
      expectMetricCard('Total dosen', '0')
      expectMetricCard('Total staff', '0')
      expect(screen.queryByText('Tidak ada data')).not.toBeInTheDocument()
    })

    it('should render empty metric card fallback when report data is missing without error', () => {
      render(<FacultiesListSummary initialData={{}} />)

      expectMetricCard('Total fakultas', 'Tidak ada data')
      expectMetricCard('Total program studi', 'Tidak ada data')
      expectMetricCard('Total dosen', 'Tidak ada data')
      expectMetricCard('Total staff', 'Tidak ada data')
      expect(getFacultyReportQuery).not.toHaveBeenCalled()
    })

    it('should render Empty error state with title, detail, and retry button when query failed', () => {
      render(
        <FacultiesListSummary
          initialData={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      expect(screen.getByText(internalError.error.title)).toBeVisible()
      expect(screen.getByText(internalError.error.detail)).toBeVisible()
      expect(screen.getByRole('button', { name: /coba lagi/i })).toBeVisible()
      expect(screen.queryByText('Total fakultas')).not.toBeInTheDocument()
    })

    it('should render skeleton while fetching report when initialData is omitted and then display metrics', async () => {
      let resolveQuery!: (v: GetFacultyReportQueryResult) => void
      vi.mocked(getFacultyReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveQuery = resolve
          }),
      )

      render(<FacultiesListSummary />)

      expect(getFacultyReportQuery).toHaveBeenCalledOnce()

      const statusEl = await waitFor(() => screen.getByRole('status'))
      expect(statusEl).toBeVisible()
      expect(statusEl.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        4,
      )

      await act(async () => {
        resolveQuery({ data: sampleReport })
      })

      await waitFor(() =>
        expect(screen.queryByRole('status')).not.toBeInTheDocument(),
      )
      expectMetricCard('Total fakultas', '5')
      expectMetricCard('Total program studi', '12')
      expectMetricCard('Total dosen', '48')
      expectMetricCard('Total staff', '20')
    })
  })

  describe('Interactions', () => {
    it('should retry loading faculty report when Coba lagi is clicked', async () => {
      let resolveRefresh!: (v: GetFacultyReportQueryResult) => void
      vi.mocked(getFacultyReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRefresh = resolve
          }),
      )

      const { user } = render(
        <FacultiesListSummary
          initialData={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      await user.click(screen.getByRole('button', { name: /coba lagi/i }))

      expect(getFacultyReportQuery).toHaveBeenCalledOnce()

      const statusEl = await waitFor(() => screen.getByRole('status'))
      expect(statusEl).toBeVisible()
      expect(statusEl.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        4,
      )
      expect(
        screen.queryByText(internalError.error.title),
      ).not.toBeInTheDocument()

      await act(async () => {
        resolveRefresh({ data: sampleReport })
      })

      await waitFor(() =>
        expect(screen.queryByRole('status')).not.toBeInTheDocument(),
      )
      expectMetricCard('Total fakultas', '5')
      expectMetricCard('Total program studi', '12')
      expectMetricCard('Total dosen', '48')
      expectMetricCard('Total staff', '20')
    })
  })
})
