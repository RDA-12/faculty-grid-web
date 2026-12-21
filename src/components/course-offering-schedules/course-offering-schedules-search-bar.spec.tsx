import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import CourseOfferingSchedulesSearchBar from './course-offering-schedules-search-bar'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

describe('CourseOfferingSchedulesSearchBar', () => {
  const pushMock = vi.fn().mockReturnValue({})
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
  })

  describe('Render', () => {
    it('should shows search input', () => {
      render(<CourseOfferingSchedulesSearchBar />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(
        screen.getByPlaceholderText('Algoritma dan Pemrograman'),
      ).toBeVisible()
      expect(inputEl).toHaveValue('')
    })

    it('should shows search input with default value when provided', () => {
      render(
        <CourseOfferingSchedulesSearchBar
          initialParams={{ search: 'algoritma' }}
        />,
      )

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(inputEl).toHaveValue('algoritma')
    })

    it('should shows clear search input button', () => {
      render(
        <CourseOfferingSchedulesSearchBar
          initialParams={{ search: 'algoritma' }}
        />,
      )

      expect(screen.getByRole('button', { name: /hapus/i })).toBeVisible()
    })

    it('should shows filter course offering schedule button', () => {
      render(<CourseOfferingSchedulesSearchBar />)

      expect(screen.getByTestId('FilterButton')).toBeVisible()
    })

    it('should shows add course offering schedule button', () => {
      render(<CourseOfferingSchedulesSearchBar />)

      expect(
        screen.getByTestId('AddCourseOfferingScheduleButton'),
      ).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should push to correct destination when searched', async () => {
      const { user } = render(<CourseOfferingSchedulesSearchBar />)

      await user.type(screen.getByLabelText(/search/i), 'algoritma')
      await user.keyboard('{Enter}')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/course-offering-schedules?pageSize=10&page=1&search=algoritma',
      )
    })

    it('should clear search input and push new route when clear search button is pressed', async () => {
      const { user } = render(<CourseOfferingSchedulesSearchBar />)

      await user.type(screen.getByLabelText(/search/i), 'algoritma')

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('algoritma')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/course-offering-schedules?pageSize=10&page=1',
      )
    })

    it('should clear prefilled search input and push new route when clear search button is pressed', async () => {
      const { user } = render(
        <CourseOfferingSchedulesSearchBar
          initialParams={{ search: 'algoritma' }}
        />,
      )

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('algoritma')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/course-offering-schedules?pageSize=10&page=1',
      )
    })

    it('should preserve active filters when clearing search input', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'algoritma',
          termId: 'term-1',
          dateFrom: '2026-09-01',
        }),
      )

      const { user } = render(
        <CourseOfferingSchedulesSearchBar
          initialParams={{ search: 'algoritma' }}
        />,
      )

      await user.click(screen.getByRole('button', { name: /hapus/i }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/course-offering-schedules?page=1&pageSize=25&termId=term-1&dateFrom=2026-09-01',
      )
    })
  })
})
