import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import { useCourse, useCourses } from '@/lib/courses/courses.hook'
import { useTerm, useTerms } from '@/lib/terms/terms.hook'
import FilterCourseOfferingButton from './filter-course-offering-button'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/terms/terms.hook', () => ({
  useTerms: vi.fn(),
  useTerm: vi.fn(),
}))

vi.mock('@/lib/courses/courses.hook', () => ({
  useCourses: vi.fn(),
  useCourse: vi.fn(),
}))

describe('FilterCourseOfferingButton', () => {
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
    vi.mocked(useTerms).mockReturnValue({
      terms: { data: [], pagination: { page: 1, pageSize: 10, total: 0 } },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useTerm).mockReturnValue({
      term: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useCourses).mockReturnValue({
      courses: { data: [], pagination: { page: 1, pageSize: 10, total: 0 } },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useCourse).mockReturnValue({
      course: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
  })

  describe('Render', () => {
    it('should render filter button without badge when no filters are active', () => {
      render(<FilterCourseOfferingButton />)

      const button = screen.getByTestId('FilterButton')
      expect(button).toBeVisible()
      expect(button.querySelector('[data-slot="badge"]')).toBeNull()
    })

    it('should show badge count 2 when termId and courseId filters are active', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          termId: 'term-1',
          courseId: 'course-1',
        }),
      )

      render(<FilterCourseOfferingButton />)

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('2')
    })
  })

  describe('Interactions', () => {
    it('should show CourseOfferingFilterForm when pressed', async () => {
      const { user } = render(<FilterCourseOfferingButton />)

      await user.click(screen.getByTestId('FilterButton'))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(
        screen.getByRole('heading', { name: 'Filter Kelas Perkuliahan' }),
      ).toBeVisible()
      expect(screen.getByTestId('CourseOfferingFilterForm')).toBeVisible()
    })

    it('should close dialog when CourseOfferingFilterForm is submitted', async () => {
      const { user } = render(<FilterCourseOfferingButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('should close dialog when Reset is pressed inside CourseOfferingFilterForm', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          termId: 'term-1',
        }),
      )

      const { user } = render(<FilterCourseOfferingButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })
})
