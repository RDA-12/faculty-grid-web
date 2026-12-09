import { cloneElement, isValidElement, type ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '../../../test/rtl-helper'
import FunctionalTitlesListSummary from './functional-titles-list-summary'
import {
  getFunctionalTitleReportQuery,
  type GetFunctionalTitleReportQueryResult,
} from '@/lib/reports/reports.query'
import type { FunctionalTitleReport } from '@/lib/reports/report.types'
import { internalError } from '../../../test/mock/http-response/common.response'

const sampleReport: FunctionalTitleReport = {
  totalFunctionalTitles: 8,
  topLecturerFunctionalTitles: [
    {
      id: 'ft-1',
      name: 'Lektor',
      count: 18,
    },
  ],
  topStaffFunctionalTitles: [
    {
      id: 'ft-2',
      name: 'Pranata Laboratorium',
      count: 6,
    },
  ],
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
  getFunctionalTitleReportQuery: vi.fn().mockResolvedValue({
    data: {
      totalFunctionalTitles: 8,
      topLecturerFunctionalTitles: [
        {
          id: 'ft-1',
          name: 'Lektor',
          count: 18,
        },
      ],
      topStaffFunctionalTitles: [
        {
          id: 'ft-2',
          name: 'Pranata Laboratorium',
          count: 6,
        },
      ],
    },
  }),
}))

function getCardByLabel(label: string): HTMLElement {
  const cardEl = screen.getByText(label).closest('[data-slot="card"]')
  expect(cardEl).not.toBeNull()
  expect(cardEl).toBeVisible()
  return cardEl as HTMLElement
}

function expectMetricCard(label: string, expectedValue: string) {
  expect(within(getCardByLabel(label)).getByText(expectedValue)).toBeVisible()
}

function expectChartCard(label: string, expectedTicks: string[]) {
  const cardEl = getCardByLabel(label)
  const chartEl = cardEl.querySelector('[data-slot="chart"]')
  expect(chartEl).toBeVisible()
  for (const tick of expectedTicks) {
    expect(within(chartEl as HTMLElement).getByText(tick)).toBeInTheDocument()
  }
}

describe('FunctionalTitlesListSummary', () => {
  describe('Render', () => {
    it('should render summary metric card and top rank charts with initialData without fetching', async () => {
      const { container } = render(
        <FunctionalTitlesListSummary initialData={{ data: sampleReport }} />,
      )

      expectMetricCard('Total jabatan fungsional', '8')
      expectChartCard('Jabatan fungsional dosen teratas', ['Lek'])
      expectChartCard('Jabatan fungsional staff teratas', ['Pra'])

      await waitFor(() => {
        expect(
          container.querySelectorAll('.recharts-bar-rectangle path'),
        ).toHaveLength(2)
      })
      expect(getFunctionalTitleReportQuery).not.toHaveBeenCalled()
    })

    it('should render zero value instead of empty state when total functional titles is 0', () => {
      render(
        <FunctionalTitlesListSummary
          initialData={{
            data: {
              totalFunctionalTitles: 0,
              topLecturerFunctionalTitles: [],
              topStaffFunctionalTitles: [],
            },
          }}
        />,
      )

      expectMetricCard('Total jabatan fungsional', '0')
      expect(
        within(getCardByLabel('Total jabatan fungsional')).queryByText(
          'Tidak ada data',
        ),
      ).not.toBeInTheDocument()
      expectMetricCard('Jabatan fungsional dosen teratas', 'Tidak ada data')
      expectMetricCard('Jabatan fungsional staff teratas', 'Tidak ada data')
    })

    it('should render empty fallback for all cards when report data is missing without error', () => {
      const { container } = render(
        <FunctionalTitlesListSummary initialData={{}} />,
      )

      expectMetricCard('Total jabatan fungsional', 'Tidak ada data')
      expectMetricCard('Jabatan fungsional dosen teratas', 'Tidak ada data')
      expectMetricCard('Jabatan fungsional staff teratas', 'Tidak ada data')
      expect(container.querySelector('[data-slot="chart"]')).toBeNull()
      expect(getFunctionalTitleReportQuery).not.toHaveBeenCalled()
    })

    it('should render Empty error state with title, detail, and retry button when query failed', () => {
      render(
        <FunctionalTitlesListSummary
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
      expect(
        screen.queryByText('Total jabatan fungsional'),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByText('Jabatan fungsional dosen teratas'),
      ).not.toBeInTheDocument()
    })

    it('should render skeleton while fetching report when initialData is omitted and then display metrics', async () => {
      let resolveQuery!: (v: GetFunctionalTitleReportQueryResult) => void
      vi.mocked(getFunctionalTitleReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveQuery = resolve
          }),
      )

      render(<FunctionalTitlesListSummary />)

      expect(getFunctionalTitleReportQuery).toHaveBeenCalledOnce()

      const statusEl = await waitFor(() => screen.getByRole('status'))
      expect(statusEl).toBeVisible()
      expect(statusEl.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        3,
      )

      await act(async () => {
        resolveQuery({ data: sampleReport })
      })

      await waitFor(() =>
        expect(screen.queryByRole('status')).not.toBeInTheDocument(),
      )
      expectMetricCard('Total jabatan fungsional', '8')
      expectChartCard('Jabatan fungsional dosen teratas', ['Lek'])
      expectChartCard('Jabatan fungsional staff teratas', ['Pra'])
    })
  })

  describe('Interactions', () => {
    it('should retry loading functional title report when Coba lagi is clicked', async () => {
      let resolveRefresh!: (v: GetFunctionalTitleReportQueryResult) => void
      vi.mocked(getFunctionalTitleReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRefresh = resolve
          }),
      )

      const { user } = render(
        <FunctionalTitlesListSummary
          initialData={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      await user.click(screen.getByRole('button', { name: /coba lagi/i }))

      expect(getFunctionalTitleReportQuery).toHaveBeenCalledOnce()

      const statusEl = await waitFor(() => screen.getByRole('status'))
      expect(statusEl).toBeVisible()
      expect(statusEl.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        3,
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
      expectMetricCard('Total jabatan fungsional', '8')
      expectChartCard('Jabatan fungsional dosen teratas', ['Lek'])
      expectChartCard('Jabatan fungsional staff teratas', ['Pra'])
    })
  })
})
