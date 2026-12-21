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
import FilterTermButton from './filter-term-button'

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

describe('FilterTermButton', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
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
        data: [],
        pagination: { page: 1, pageSize: 10, total: 0 },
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
    it('should render filter button without badge when no filters are active', () => {
      render(<FilterTermButton />)

      const button = screen.getByTestId('FilterButton')
      expect(button).toBeVisible()
      expect(button.querySelector('[data-slot="badge"]')).toBeNull()
    })

    it('should show badge count 2 when academicYearId and status filters are active', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          academicYearId: 'year-1',
          status: 'active',
        }),
      )

      render(<FilterTermButton />)

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('2')
    })
  })

  describe('Interactions', () => {
    it('should show TermFilterForm when pressed', async () => {
      const { user } = render(<FilterTermButton />)

      await user.click(screen.getByTestId('FilterButton'))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(
        screen.getByRole('heading', { name: 'Filter Semester Akademik' }),
      ).toBeVisible()
      expect(screen.getByTestId('TermFilterForm')).toBeVisible()
    })

    it('should close dialog when TermFilterForm is submitted', async () => {
      const { user } = render(<FilterTermButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('should close dialog when Reset is pressed inside TermFilterForm', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          status: 'active',
        }),
      )

      const { user } = render(<FilterTermButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })
})
