import { cloneElement, isValidElement, type ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '../../../test/rtl-helper'
import RanksListSummary from './ranks-list-summary'
import {
  getRankReportQuery,
  type GetRankReportQueryResult,
} from '@/lib/reports/reports.query'
import type { RankReport } from '@/lib/reports/report.types'
import { RankType } from '@/lib/rank/rank.types'
import { internalError } from '../../../test/mock/http-response/common.response'

const sampleReport: RankReport = {
  totalRanks: 10,
  ranksByType: {
    asn: 6,
    military: 4,
  },
  topLecturerRanks: [
    {
      id: 'rank-1',
      name: 'Penata Muda',
      shortName: 'III/a',
      type: RankType.asn,
      count: 14,
    },
  ],
  topStaffRanks: [
    {
      id: 'rank-2',
      name: 'Pengatur',
      shortName: 'II/c',
      type: RankType.asn,
      count: 9,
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
  getRankReportQuery: vi.fn().mockResolvedValue({
    data: {
      totalRanks: 10,
      ranksByType: {
        asn: 6,
        military: 4,
      },
      topLecturerRanks: [
        {
          id: 'rank-1',
          name: 'Penata Muda',
          shortName: 'III/a',
          type: 'asn',
          count: 14,
        },
      ],
      topStaffRanks: [
        {
          id: 'rank-2',
          name: 'Pengatur',
          shortName: 'II/c',
          type: 'asn',
          count: 9,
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

describe('RanksListSummary', () => {
  describe('Render', () => {
    it('should render all summary metric cards and top rank charts with initialData without fetching', async () => {
      const { container } = render(
        <RanksListSummary initialData={{ data: sampleReport }} />,
      )

      expectMetricCard('Total pangkat/golongan', '10')
      expectMetricCard('Pangkat/golongan ASN', '6')
      expectMetricCard('Pangkat/golongan militer', '4')

      expectChartCard('Pangkat/golongan dosen teratas', ['Pen'])
      expectChartCard('Pangkat/golongan staff teratas', ['Pen'])

      await waitFor(() => {
        expect(
          container.querySelectorAll('.recharts-bar-rectangle path'),
        ).toHaveLength(2)
      })
      expect(getRankReportQuery).not.toHaveBeenCalled()
    })

    it('should render zero values instead of empty state when report metrics are 0', () => {
      render(
        <RanksListSummary
          initialData={{
            data: {
              totalRanks: 0,
              ranksByType: {
                asn: 0,
                military: 0,
              },
              topLecturerRanks: [],
              topStaffRanks: [],
            },
          }}
        />,
      )

      expectMetricCard('Total pangkat/golongan', '0')
      expectMetricCard('Pangkat/golongan ASN', '0')
      expectMetricCard('Pangkat/golongan militer', '0')
      expect(
        within(getCardByLabel('Total pangkat/golongan')).queryByText(
          'Tidak ada data',
        ),
      ).not.toBeInTheDocument()
      expect(
        within(getCardByLabel('Pangkat/golongan ASN')).queryByText(
          'Tidak ada data',
        ),
      ).not.toBeInTheDocument()
      expect(
        within(getCardByLabel('Pangkat/golongan militer')).queryByText(
          'Tidak ada data',
        ),
      ).not.toBeInTheDocument()

      expectMetricCard('Pangkat/golongan dosen teratas', 'Tidak ada data')
      expectMetricCard('Pangkat/golongan staff teratas', 'Tidak ada data')
    })

    it('should render empty fallback for all cards when report data is missing without error', () => {
      const { container } = render(<RanksListSummary initialData={{}} />)

      expectMetricCard('Total pangkat/golongan', 'Tidak ada data')
      expectMetricCard('Pangkat/golongan ASN', 'Tidak ada data')
      expectMetricCard('Pangkat/golongan militer', 'Tidak ada data')
      expectMetricCard('Pangkat/golongan dosen teratas', 'Tidak ada data')
      expectMetricCard('Pangkat/golongan staff teratas', 'Tidak ada data')
      expect(container.querySelector('[data-slot="chart"]')).toBeNull()
      expect(getRankReportQuery).not.toHaveBeenCalled()
    })

    it('should render Empty error state with title, detail, and retry button when query failed', () => {
      render(
        <RanksListSummary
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
        screen.queryByText('Total pangkat/golongan'),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByText('Pangkat/golongan dosen teratas'),
      ).not.toBeInTheDocument()
    })

    it('should render skeleton while fetching report when initialData is omitted and then display metrics', async () => {
      let resolveQuery!: (v: GetRankReportQueryResult) => void
      vi.mocked(getRankReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveQuery = resolve
          }),
      )

      render(<RanksListSummary />)

      expect(getRankReportQuery).toHaveBeenCalledOnce()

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
      expectMetricCard('Total pangkat/golongan', '10')
      expectMetricCard('Pangkat/golongan ASN', '6')
      expectMetricCard('Pangkat/golongan militer', '4')
      expectChartCard('Pangkat/golongan dosen teratas', ['Pen'])
      expectChartCard('Pangkat/golongan staff teratas', ['Pen'])
    })
  })

  describe('Interactions', () => {
    it('should retry loading rank report when Coba lagi is clicked', async () => {
      let resolveRefresh!: (v: GetRankReportQueryResult) => void
      vi.mocked(getRankReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRefresh = resolve
          }),
      )

      const { user } = render(
        <RanksListSummary
          initialData={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      await user.click(screen.getByRole('button', { name: /coba lagi/i }))

      expect(getRankReportQuery).toHaveBeenCalledOnce()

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
      expectMetricCard('Total pangkat/golongan', '10')
      expectMetricCard('Pangkat/golongan ASN', '6')
      expectMetricCard('Pangkat/golongan militer', '4')
      expectChartCard('Pangkat/golongan dosen teratas', ['Pen'])
      expectChartCard('Pangkat/golongan staff teratas', ['Pen'])
    })
  })
})
