import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import { useProgram, usePrograms } from '@/lib/programs/programs.hook'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import FilterCourseButton from './filter-course-button'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn(),
  useProgram: vi.fn(),
}))

describe('FilterCourseButton', () => {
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
    vi.mocked(usePrograms).mockReturnValue({
      programs: { data: [], pagination: { page: 1, pageSize: 10, total: 0 } },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useProgram).mockReturnValue({
      program: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
  })

  describe('Render', () => {
    it('should render filter button without badge when no filters are active', () => {
      render(<FilterCourseButton />)

      const button = screen.getByTestId('FilterButton')
      expect(button).toBeVisible()
      expect(button.querySelector('[data-slot="badge"]')).toBeNull()
    })

    it('should show badge count 4 when all filters are active in university scope', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          programId: 'program-1',
          semester: '3',
          courseType: 'mandatory',
          deliveryType: 'theory',
        }),
      )

      render(<FilterCourseButton />)

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('4')
    })

    it('should exclude programId from badge count in program scope', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          programId: 'program-1',
          semester: '3',
        }),
      )

      render(
        <DashboardScopeProvider
          initialScope={{ type: 'program', programId: 'program-1' }}
        >
          <FilterCourseButton />
        </DashboardScopeProvider>,
      )

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('1')
    })
  })

  describe('Interactions', () => {
    it('should show CourseFilterForm when pressed', async () => {
      const { user } = render(<FilterCourseButton />)

      await user.click(screen.getByTestId('FilterButton'))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(
        screen.getByRole('heading', { name: 'Filter Mata Kuliah' }),
      ).toBeVisible()
      expect(screen.getByTestId('CourseFilterForm')).toBeVisible()
    })

    it('should close dialog when CourseFilterForm is submitted', async () => {
      const { user } = render(<FilterCourseButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('should close dialog when Reset is pressed inside CourseFilterForm', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          semester: '3',
        }),
      )

      const { user } = render(<FilterCourseButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })
})
