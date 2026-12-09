import { cloneElement, isValidElement, type ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '../../../test/rtl-helper'
import CoursesListSummary from './courses-list-summary'
import {
  getCourseReportQuery,
  type GetCourseReportQueryResult,
} from '@/lib/reports/reports.query'
import type { CourseReport } from '@/lib/reports/report.types'
import { ProgramDegreeLevel } from '@/lib/programs/program.types'
import { internalError } from '../../../test/mock/http-response/common.response'

const sampleReport: CourseReport = {
  totalCourses: 120,
  byCourseType: {
    mandatory: 90,
    elective: 30,
  },
  byDeliveryType: {
    theory: 85,
    labwork: 35,
  },
  topFaculties: [
    {
      id: 'faculty-1',
      name: 'Fakultas Teknik',
      count: 50,
    },
  ],
  topPrograms: [
    {
      id: 'program-1',
      name: 'Informatika',
      degreeLevel: ProgramDegreeLevel.bachelor,
      count: 32,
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
  getCourseReportQuery: vi.fn().mockResolvedValue({
    data: {
      totalCourses: 120,
      byCourseType: {
        mandatory: 90,
        elective: 30,
      },
      byDeliveryType: {
        theory: 85,
        labwork: 35,
      },
      topFaculties: [
        {
          id: 'faculty-1',
          name: 'Fakultas Teknik',
          count: 50,
        },
      ],
      topPrograms: [
        {
          id: 'program-1',
          name: 'Informatika',
          degreeLevel: 'bachelor',
          count: 32,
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

describe('CoursesListSummary', () => {
  describe('Render', () => {
    it('should render all summary metric cards and top rank charts with initialData without fetching', async () => {
      const { container } = render(
        <CoursesListSummary initialData={{ data: sampleReport }} />,
      )

      expectMetricCard('Total mata kuliah', '120')
      expectMetricCard('Mata kuliah wajib', '90')
      expectMetricCard('Mata kuliah pilihan', '30')
      expectMetricCard('Teori', '85')
      expectMetricCard('Praktikum', '35')

      expectChartCard('Fakultas teratas', ['Fak'])
      expectChartCard('Program studi teratas', ['Inf'])

      await waitFor(() => {
        expect(
          container.querySelectorAll('.recharts-bar-rectangle path'),
        ).toHaveLength(2)
      })
      expect(getCourseReportQuery).not.toHaveBeenCalled()
    })

    it('should render zero values instead of empty state when report metrics are 0', () => {
      render(
        <CoursesListSummary
          initialData={{
            data: {
              totalCourses: 0,
              byCourseType: {
                mandatory: 0,
                elective: 0,
              },
              byDeliveryType: {
                theory: 0,
                labwork: 0,
              },
              topFaculties: [],
              topPrograms: [],
            },
          }}
        />,
      )

      expectMetricCard('Total mata kuliah', '0')
      expectMetricCard('Mata kuliah wajib', '0')
      expectMetricCard('Mata kuliah pilihan', '0')
      expectMetricCard('Teori', '0')
      expectMetricCard('Praktikum', '0')

      for (const label of [
        'Total mata kuliah',
        'Mata kuliah wajib',
        'Mata kuliah pilihan',
        'Teori',
        'Praktikum',
      ]) {
        expect(
          within(getCardByLabel(label)).queryByText('Tidak ada data'),
        ).not.toBeInTheDocument()
      }

      expectMetricCard('Fakultas teratas', 'Tidak ada data')
      expectMetricCard('Program studi teratas', 'Tidak ada data')
    })

    it('should render empty fallback for all cards when report data is missing without error', () => {
      const { container } = render(<CoursesListSummary initialData={{}} />)

      expectMetricCard('Total mata kuliah', 'Tidak ada data')
      expectMetricCard('Mata kuliah wajib', 'Tidak ada data')
      expectMetricCard('Mata kuliah pilihan', 'Tidak ada data')
      expectMetricCard('Teori', 'Tidak ada data')
      expectMetricCard('Praktikum', 'Tidak ada data')
      expectMetricCard('Fakultas teratas', 'Tidak ada data')
      expectMetricCard('Program studi teratas', 'Tidak ada data')
      expect(container.querySelector('[data-slot="chart"]')).toBeNull()
      expect(getCourseReportQuery).not.toHaveBeenCalled()
    })

    it('should render Empty error state with title, detail, and retry button when query failed', () => {
      render(
        <CoursesListSummary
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
      expect(screen.queryByText('Total mata kuliah')).not.toBeInTheDocument()
      expect(screen.queryByText('Fakultas teratas')).not.toBeInTheDocument()
    })

    it('should render skeleton while fetching report when initialData is omitted and then display metrics', async () => {
      let resolveQuery!: (v: GetCourseReportQueryResult) => void
      vi.mocked(getCourseReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveQuery = resolve
          }),
      )

      render(<CoursesListSummary />)

      expect(getCourseReportQuery).toHaveBeenCalledOnce()

      const statusEl = await waitFor(() => screen.getByRole('status'))
      expect(statusEl).toBeVisible()
      expect(statusEl.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        7,
      )

      await act(async () => {
        resolveQuery({ data: sampleReport })
      })

      await waitFor(() =>
        expect(screen.queryByRole('status')).not.toBeInTheDocument(),
      )
      expectMetricCard('Total mata kuliah', '120')
      expectMetricCard('Mata kuliah wajib', '90')
      expectMetricCard('Mata kuliah pilihan', '30')
      expectMetricCard('Teori', '85')
      expectMetricCard('Praktikum', '35')
      expectChartCard('Fakultas teratas', ['Fak'])
      expectChartCard('Program studi teratas', ['Inf'])
    })
  })

  describe('Interactions', () => {
    it('should retry loading course report when Coba lagi is clicked', async () => {
      let resolveRefresh!: (v: GetCourseReportQueryResult) => void
      vi.mocked(getCourseReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRefresh = resolve
          }),
      )

      const { user } = render(
        <CoursesListSummary
          initialData={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      await user.click(screen.getByRole('button', { name: /coba lagi/i }))

      expect(getCourseReportQuery).toHaveBeenCalledOnce()

      const statusEl = await waitFor(() => screen.getByRole('status'))
      expect(statusEl).toBeVisible()
      expect(statusEl.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        7,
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
      expectMetricCard('Total mata kuliah', '120')
      expectMetricCard('Mata kuliah wajib', '90')
      expectMetricCard('Mata kuliah pilihan', '30')
      expectMetricCard('Teori', '85')
      expectMetricCard('Praktikum', '35')
      expectChartCard('Fakultas teratas', ['Fak'])
      expectChartCard('Program studi teratas', ['Inf'])
    })
  })
})
