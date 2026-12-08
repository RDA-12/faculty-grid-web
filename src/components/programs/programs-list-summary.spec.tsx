import { cloneElement, isValidElement, type ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '../../../test/rtl-helper'
import ProgramsListSummary from './programs-list-summary'
import {
  getProgramReportQuery,
  type GetProgramReportQueryResult,
} from '@/lib/reports/reports.query'
import type { ProgramReport } from '@/lib/reports/report.types'
import { internalError } from '../../../test/mock/http-response/common.response'

const sampleReport: ProgramReport = {
  totalPrograms: 12,
  programsByDegreeLevel: {
    bachelor: 8,
    master: 3,
    doctorate: 1,
  },
  totalCourses: 120,
  totalInternalLecturers: 48,
  totalProgramStaff: 15,
}

vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('recharts')>()
  return {
    ...actual,
    ResponsiveContainer: ({
      children,
    }: {
      children: ReactElement<{ width?: number; height?: number }>
    }) => (
      <div data-testid="responsive-container">
        {isValidElement(children)
          ? cloneElement(children, { width: 320, height: 200 })
          : children}
      </div>
    ),
  }
})

vi.mock('@/lib/reports/reports.query', () => ({
  getProgramReportQuery: vi.fn().mockResolvedValue({
    data: {
      totalPrograms: 12,
      programsByDegreeLevel: {
        bachelor: 8,
        master: 3,
        doctorate: 1,
      },
      totalCourses: 120,
      totalInternalLecturers: 48,
      totalProgramStaff: 15,
    },
  }),
}))

function expectMetricCard(label: string, expectedValue: string) {
  const cardEl = screen.getByText(label).closest('[data-slot="card"]')
  expect(cardEl).not.toBeNull()
  expect(cardEl).toBeVisible()
  expect(within(cardEl as HTMLElement).getByText(expectedValue)).toBeVisible()
}

describe('ProgramsListSummary', () => {
  describe('Render', () => {
    it('should render all summary metric cards and degree level chart with initialData without fetching', async () => {
      const { container } = render(
        <ProgramsListSummary initialData={{ data: sampleReport }} />,
      )

      expectMetricCard('Total program studi', '12')
      expectMetricCard('Total mata kuliah', '120')
      expectMetricCard('Total dosen', '48')
      expectMetricCard('Total staff', '15')

      expect(
        screen.getByText('Program studi per tingkat pendidikan'),
      ).toBeVisible()
      const chartEl = container.querySelector('[data-slot="chart"]')
      expect(chartEl).toBeVisible()
      expect(within(chartEl as HTMLElement).getByText('S1')).toBeInTheDocument()
      expect(within(chartEl as HTMLElement).getByText('S2')).toBeInTheDocument()
      expect(within(chartEl as HTMLElement).getByText('S3')).toBeInTheDocument()

      await waitFor(() => {
        expect(
          container.querySelectorAll('.recharts-bar-rectangle path'),
        ).toHaveLength(3)
      })
      expect(getProgramReportQuery).not.toHaveBeenCalled()
    })

    it('should render zero values instead of empty state when report metrics are 0', () => {
      const { container } = render(
        <ProgramsListSummary
          initialData={{
            data: {
              totalPrograms: 0,
              programsByDegreeLevel: {
                bachelor: 0,
                master: 0,
                doctorate: 0,
              },
              totalCourses: 0,
              totalInternalLecturers: 0,
              totalProgramStaff: 0,
            },
          }}
        />,
      )

      expectMetricCard('Total program studi', '0')
      expectMetricCard('Total mata kuliah', '0')
      expectMetricCard('Total dosen', '0')
      expectMetricCard('Total staff', '0')

      const chartEl = container.querySelector('[data-slot="chart"]')
      expect(chartEl).toBeVisible()
      expect(within(chartEl as HTMLElement).getByText('S1')).toBeInTheDocument()
      expect(within(chartEl as HTMLElement).getByText('S2')).toBeInTheDocument()
      expect(within(chartEl as HTMLElement).getByText('S3')).toBeInTheDocument()
      expect(screen.queryByText('Tidak ada data')).not.toBeInTheDocument()
    })

    it('should render empty fallback for all cards when report data is missing without error', () => {
      const { container } = render(<ProgramsListSummary initialData={{}} />)

      expectMetricCard('Total program studi', 'Tidak ada data')
      expectMetricCard('Total mata kuliah', 'Tidak ada data')
      expectMetricCard('Total dosen', 'Tidak ada data')
      expectMetricCard('Total staff', 'Tidak ada data')
      expectMetricCard('Program studi per tingkat pendidikan', 'Tidak ada data')
      expect(container.querySelector('[data-slot="chart"]')).toBeNull()
      expect(getProgramReportQuery).not.toHaveBeenCalled()
    })

    it('should render Empty error state with title, detail, and retry button when query failed', () => {
      render(
        <ProgramsListSummary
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
      expect(screen.queryByText('Total program studi')).not.toBeInTheDocument()
      expect(
        screen.queryByText('Program studi per tingkat pendidikan'),
      ).not.toBeInTheDocument()
    })

    it('should render skeleton while fetching report when initialData is omitted and then display metrics', async () => {
      let resolveQuery!: (v: GetProgramReportQueryResult) => void
      vi.mocked(getProgramReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveQuery = resolve
          }),
      )

      const { container } = render(<ProgramsListSummary />)

      expect(getProgramReportQuery).toHaveBeenCalledOnce()

      const statusEl = await waitFor(() => screen.getByRole('status'))
      expect(statusEl).toBeVisible()
      expect(statusEl.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        5,
      )

      await act(async () => {
        resolveQuery({ data: sampleReport })
      })

      await waitFor(() =>
        expect(screen.queryByRole('status')).not.toBeInTheDocument(),
      )
      expectMetricCard('Total program studi', '12')
      expectMetricCard('Total mata kuliah', '120')
      expectMetricCard('Total dosen', '48')
      expectMetricCard('Total staff', '15')

      const chartEl = container.querySelector('[data-slot="chart"]')
      expect(chartEl).toBeVisible()
      expect(within(chartEl as HTMLElement).getByText('S1')).toBeInTheDocument()
      expect(within(chartEl as HTMLElement).getByText('S2')).toBeInTheDocument()
      expect(within(chartEl as HTMLElement).getByText('S3')).toBeInTheDocument()
    })
  })

  describe('Interactions', () => {
    it('should retry loading program report when Coba lagi is clicked', async () => {
      let resolveRefresh!: (v: GetProgramReportQueryResult) => void
      vi.mocked(getProgramReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRefresh = resolve
          }),
      )

      const { container, user } = render(
        <ProgramsListSummary
          initialData={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      await user.click(screen.getByRole('button', { name: /coba lagi/i }))

      expect(getProgramReportQuery).toHaveBeenCalledOnce()

      const statusEl = await waitFor(() => screen.getByRole('status'))
      expect(statusEl).toBeVisible()
      expect(statusEl.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        5,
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
      expectMetricCard('Total program studi', '12')
      expectMetricCard('Total mata kuliah', '120')
      expectMetricCard('Total dosen', '48')
      expectMetricCard('Total staff', '15')

      const chartEl = container.querySelector('[data-slot="chart"]')
      expect(chartEl).toBeVisible()
      expect(within(chartEl as HTMLElement).getByText('S1')).toBeInTheDocument()
      expect(within(chartEl as HTMLElement).getByText('S2')).toBeInTheDocument()
      expect(within(chartEl as HTMLElement).getByText('S3')).toBeInTheDocument()
    })
  })
})
