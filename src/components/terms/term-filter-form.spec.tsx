import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import {
  useAcademicYear,
  useAcademicYears,
} from '@/lib/academic-years/academic-years.hook'
import { AcademicYearStatus } from '@/lib/academic-years/academic-year.types'
import TermFilterForm from './term-filter-form'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/academic-years/academic-years.hook', () => ({
  useAcademicYears: vi.fn(),
  useAcademicYear: vi.fn(),
}))

describe('TermFilterForm', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
  }
  const academicYear1 = {
    id: 'year-1',
    name: '2026/2027',
    startDate: '2026-08-01',
    endDate: '2027-07-31',
    status: AcademicYearStatus.active,
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(useSearchParams).mockReturnValue(
      new ReadonlyURLSearchParams({ pageSize: '10' }),
    )
    vi.mocked(useAcademicYears).mockReturnValue({
      academicYears: {
        data: [academicYear1],
        pagination: { page: 1, pageSize: 10, total: 1 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useAcademicYear).mockReturnValue({
      academicYear: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
  })

  describe('Render', () => {
    it('should render Tahun Akademik and Status Semester fields and action buttons', () => {
      render(<TermFilterForm />)

      expect(screen.getByTestId('TermFilterForm')).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      ).toBeVisible()
      expect(screen.getByLabelText('Status Semester')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Reset' })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Terapkan' })).toBeVisible()
    })

    it('should prefill active filter values from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          academicYearId: 'year-1',
          status: 'active',
        }),
      )
      vi.mocked(useAcademicYear).mockReturnValue({
        academicYear: academicYear1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<TermFilterForm />)

      expect(useAcademicYear).toHaveBeenCalledWith('year-1')
      expect(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      ).toHaveValue('2026/2027')
      expect(screen.getByLabelText('Status Semester')).toHaveTextContent(
        'Aktif',
      )
    })
  })

  describe('Interactions', () => {
    it('should update URL with selected filters, reset page to 1, preserve search and pageSize, and call onComplete on submit', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'ganjil',
        }),
      )

      const { user } = render(<TermFilterForm onComplete={onComplete} />)

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih tahun akademik' }),
      )
      await user.click(screen.getByRole('option', { name: '2026/2027' }))

      await user.click(screen.getByLabelText('Status Semester'))
      await user.click(screen.getByRole('option', { name: 'Direncanakan' }))

      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/terms?page=1&pageSize=25&search=ganjil&academicYearId=year-1&status=planned',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should clear only filter params, reset page to 1, preserve search and pageSize, and call onComplete on Reset', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'ganjil',
          academicYearId: 'year-1',
          status: 'active',
        }),
      )
      vi.mocked(useAcademicYear).mockReturnValue({
        academicYear: academicYear1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      const { user } = render(<TermFilterForm onComplete={onComplete} />)

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/terms?page=1&pageSize=25&search=ganjil',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })
})
