import { cloneElement, isValidElement, type ReactElement } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '../../../test/rtl-helper'
import {
  GuestLecturersListSummary,
  InternalLecturersListSummary,
} from './lecturers-list-summary'
import {
  getGuestLecturerReportQuery,
  getInternalLecturerReportQuery,
  type GetGuestLecturerReportQueryResult,
  type GetInternalLecturerReportQueryResult,
} from '@/lib/reports/reports.query'
import type {
  GuestLecturerReport,
  InternalLecturerReport,
} from '@/lib/reports/report.types'
import { ProgramDegreeLevel } from '@/lib/programs/program.types'
import { internalError } from '../../../test/mock/http-response/common.response'

const sampleInternalReport: InternalLecturerReport = {
  total: 48,
  byEmploymentStatus: {
    asn: 30,
    military: 8,
    contract: 10,
  },
  byAcademicDegree: {
    bachelor: 4,
    master: 28,
    doctorate: 16,
  },
  topFaculties: [
    {
      id: 'faculty-1',
      name: 'Fakultas Teknik',
      count: 20,
    },
  ],
  topPrograms: [
    {
      id: 'program-1',
      name: 'Informatika',
      degreeLevel: ProgramDegreeLevel.bachelor,
      count: 12,
    },
  ],
}

const sampleGuestReport: GuestLecturerReport = {
  total: 14,
  byAcademicDegree: {
    bachelor: 2,
    master: 7,
    doctorate: 5,
  },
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
  getInternalLecturerReportQuery: vi.fn().mockResolvedValue({
    data: {
      total: 48,
      byEmploymentStatus: {
        asn: 30,
        military: 8,
        contract: 10,
      },
      byAcademicDegree: {
        bachelor: 4,
        master: 28,
        doctorate: 16,
      },
      topFaculties: [
        {
          id: 'faculty-1',
          name: 'Fakultas Teknik',
          count: 20,
        },
      ],
      topPrograms: [
        {
          id: 'program-1',
          name: 'Informatika',
          degreeLevel: 'bachelor',
          count: 12,
        },
      ],
    },
  }),
  getGuestLecturerReportQuery: vi.fn().mockResolvedValue({
    data: {
      total: 14,
      byAcademicDegree: {
        bachelor: 2,
        master: 7,
        doctorate: 5,
      },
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

describe('InternalLecturersListSummary', () => {
  describe('Render', () => {
    it('should render all summary metric cards and top rank charts with initialData without fetching', async () => {
      const { container } = render(
        <InternalLecturersListSummary
          initialData={{ data: sampleInternalReport }}
        />,
      )

      expectMetricCard('Total dosen tetap', '48')
      expectMetricCard('Dosen ASN', '30')
      expectMetricCard('Dosen militer', '8')
      expectMetricCard('Dosen kontrak', '10')

      expectChartCard('Pendidikan terakhir', ['S1', 'S2', 'S3'])
      expectChartCard('Fakultas teratas', ['Fak'])
      expectChartCard('Program studi teratas', ['Inf'])

      await waitFor(() => {
        expect(
          container.querySelectorAll('.recharts-bar-rectangle path'),
        ).toHaveLength(5)
      })
      expect(getInternalLecturerReportQuery).not.toHaveBeenCalled()
    })

    it('should render zero values instead of empty state when report metrics are 0', () => {
      render(
        <InternalLecturersListSummary
          initialData={{
            data: {
              total: 0,
              byEmploymentStatus: {
                asn: 0,
                military: 0,
                contract: 0,
              },
              byAcademicDegree: {
                bachelor: 0,
                master: 0,
                doctorate: 0,
              },
              topFaculties: [],
              topPrograms: [],
            },
          }}
        />,
      )

      expectMetricCard('Total dosen tetap', '0')
      expectMetricCard('Dosen ASN', '0')
      expectMetricCard('Dosen militer', '0')
      expectMetricCard('Dosen kontrak', '0')

      expectChartCard('Pendidikan terakhir', ['S1', 'S2', 'S3'])
      expect(
        within(getCardByLabel('Pendidikan terakhir')).queryByText(
          'Tidak ada data',
        ),
      ).not.toBeInTheDocument()

      expectMetricCard('Fakultas teratas', 'Tidak ada data')
      expectMetricCard('Program studi teratas', 'Tidak ada data')
    })

    it('should render empty fallback for all cards when report data is missing without error', () => {
      const { container } = render(
        <InternalLecturersListSummary initialData={{}} />,
      )

      expectMetricCard('Total dosen tetap', 'Tidak ada data')
      expectMetricCard('Dosen ASN', 'Tidak ada data')
      expectMetricCard('Dosen militer', 'Tidak ada data')
      expectMetricCard('Dosen kontrak', 'Tidak ada data')
      expectMetricCard('Pendidikan terakhir', 'Tidak ada data')
      expectMetricCard('Fakultas teratas', 'Tidak ada data')
      expectMetricCard('Program studi teratas', 'Tidak ada data')
      expect(container.querySelector('[data-slot="chart"]')).toBeNull()
      expect(getInternalLecturerReportQuery).not.toHaveBeenCalled()
    })

    it('should render Empty error state with title, detail, and retry button when query failed', () => {
      render(
        <InternalLecturersListSummary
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
      expect(screen.queryByText('Total dosen tetap')).not.toBeInTheDocument()
      expect(screen.queryByText('Pendidikan terakhir')).not.toBeInTheDocument()
    })

    it('should render skeleton while fetching report when initialData is omitted and then display metrics', async () => {
      let resolveQuery!: (v: GetInternalLecturerReportQueryResult) => void
      vi.mocked(getInternalLecturerReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveQuery = resolve
          }),
      )

      render(<InternalLecturersListSummary />)

      expect(getInternalLecturerReportQuery).toHaveBeenCalledOnce()

      const statusEl = await waitFor(() => screen.getByRole('status'))
      expect(statusEl).toBeVisible()
      expect(statusEl.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        7,
      )

      await act(async () => {
        resolveQuery({ data: sampleInternalReport })
      })

      await waitFor(() =>
        expect(screen.queryByRole('status')).not.toBeInTheDocument(),
      )
      expectMetricCard('Total dosen tetap', '48')
      expectMetricCard('Dosen ASN', '30')
      expectMetricCard('Dosen militer', '8')
      expectMetricCard('Dosen kontrak', '10')
      expectChartCard('Pendidikan terakhir', ['S1', 'S2', 'S3'])
      expectChartCard('Fakultas teratas', ['Fak'])
      expectChartCard('Program studi teratas', ['Inf'])
    })
  })

  describe('Interactions', () => {
    it('should retry loading internal lecturer report when Coba lagi is clicked', async () => {
      let resolveRefresh!: (v: GetInternalLecturerReportQueryResult) => void
      vi.mocked(getInternalLecturerReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRefresh = resolve
          }),
      )

      const { user } = render(
        <InternalLecturersListSummary
          initialData={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      await user.click(screen.getByRole('button', { name: /coba lagi/i }))

      expect(getInternalLecturerReportQuery).toHaveBeenCalledOnce()

      const statusEl = await waitFor(() => screen.getByRole('status'))
      expect(statusEl).toBeVisible()
      expect(statusEl.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        7,
      )
      expect(
        screen.queryByText(internalError.error.title),
      ).not.toBeInTheDocument()

      await act(async () => {
        resolveRefresh({ data: sampleInternalReport })
      })

      await waitFor(() =>
        expect(screen.queryByRole('status')).not.toBeInTheDocument(),
      )
      expectMetricCard('Total dosen tetap', '48')
      expectMetricCard('Dosen ASN', '30')
      expectMetricCard('Dosen militer', '8')
      expectMetricCard('Dosen kontrak', '10')
      expectChartCard('Pendidikan terakhir', ['S1', 'S2', 'S3'])
      expectChartCard('Fakultas teratas', ['Fak'])
      expectChartCard('Program studi teratas', ['Inf'])
    })
  })
})

describe('GuestLecturersListSummary', () => {
  describe('Render', () => {
    it('should render all summary metric cards with initialData without fetching', () => {
      render(
        <GuestLecturersListSummary initialData={{ data: sampleGuestReport }} />,
      )

      expectMetricCard('Total dosen tamu', '14')
      expectMetricCard('S1 - Sarjana', '2')
      expectMetricCard('S2 - Magister', '7')
      expectMetricCard('S3 - Doktor', '5')
      expect(getGuestLecturerReportQuery).not.toHaveBeenCalled()
    })

    it('should render zero values instead of empty state when report metrics are 0', () => {
      render(
        <GuestLecturersListSummary
          initialData={{
            data: {
              total: 0,
              byAcademicDegree: {
                bachelor: 0,
                master: 0,
                doctorate: 0,
              },
            },
          }}
        />,
      )

      expectMetricCard('Total dosen tamu', '0')
      expectMetricCard('S1 - Sarjana', '0')
      expectMetricCard('S2 - Magister', '0')
      expectMetricCard('S3 - Doktor', '0')
      expect(screen.queryByText('Tidak ada data')).not.toBeInTheDocument()
    })

    it('should render empty fallback for all cards when report data is missing without error', () => {
      render(<GuestLecturersListSummary initialData={{}} />)

      expectMetricCard('Total dosen tamu', 'Tidak ada data')
      expectMetricCard('S1 - Sarjana', 'Tidak ada data')
      expectMetricCard('S2 - Magister', 'Tidak ada data')
      expectMetricCard('S3 - Doktor', 'Tidak ada data')
      expect(getGuestLecturerReportQuery).not.toHaveBeenCalled()
    })

    it('should render Empty error state with title, detail, and retry button when query failed', () => {
      render(
        <GuestLecturersListSummary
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
      expect(screen.queryByText('Total dosen tamu')).not.toBeInTheDocument()
    })

    it('should render skeleton while fetching report when initialData is omitted and then display metrics', async () => {
      let resolveQuery!: (v: GetGuestLecturerReportQueryResult) => void
      vi.mocked(getGuestLecturerReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveQuery = resolve
          }),
      )

      render(<GuestLecturersListSummary />)

      expect(getGuestLecturerReportQuery).toHaveBeenCalledOnce()

      const statusEl = await waitFor(() => screen.getByRole('status'))
      expect(statusEl).toBeVisible()
      expect(statusEl.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        4,
      )

      await act(async () => {
        resolveQuery({ data: sampleGuestReport })
      })

      await waitFor(() =>
        expect(screen.queryByRole('status')).not.toBeInTheDocument(),
      )
      expectMetricCard('Total dosen tamu', '14')
      expectMetricCard('S1 - Sarjana', '2')
      expectMetricCard('S2 - Magister', '7')
      expectMetricCard('S3 - Doktor', '5')
    })
  })

  describe('Interactions', () => {
    it('should retry loading guest lecturer report when Coba lagi is clicked', async () => {
      let resolveRefresh!: (v: GetGuestLecturerReportQueryResult) => void
      vi.mocked(getGuestLecturerReportQuery).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRefresh = resolve
          }),
      )

      const { user } = render(
        <GuestLecturersListSummary
          initialData={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      await user.click(screen.getByRole('button', { name: /coba lagi/i }))

      expect(getGuestLecturerReportQuery).toHaveBeenCalledOnce()

      const statusEl = await waitFor(() => screen.getByRole('status'))
      expect(statusEl).toBeVisible()
      expect(statusEl.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(
        4,
      )
      expect(
        screen.queryByText(internalError.error.title),
      ).not.toBeInTheDocument()

      await act(async () => {
        resolveRefresh({ data: sampleGuestReport })
      })

      await waitFor(() =>
        expect(screen.queryByRole('status')).not.toBeInTheDocument(),
      )
      expectMetricCard('Total dosen tamu', '14')
      expectMetricCard('S1 - Sarjana', '2')
      expectMetricCard('S2 - Magister', '7')
      expectMetricCard('S3 - Doktor', '5')
    })
  })
})
