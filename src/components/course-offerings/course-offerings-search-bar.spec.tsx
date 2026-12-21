import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import CourseOfferingsSearchBar from './course-offerings-search-bar'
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

describe('CourseOfferingsSearchBar', () => {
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
      render(<CourseOfferingsSearchBar />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(screen.getByPlaceholderText('Kelas A')).toBeVisible()
      expect(inputEl).toHaveValue('')
    })

    it('should shows search input with default value when provided', () => {
      render(<CourseOfferingsSearchBar initialParams={{ search: 'kelas a' }} />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(inputEl).toHaveValue('kelas a')
    })

    it('should shows clear search input button', () => {
      render(<CourseOfferingsSearchBar initialParams={{ search: 'kelas a' }} />)

      expect(screen.getByRole('button', { name: /hapus/i })).toBeVisible()
    })

    it('should shows filter course offering button', () => {
      render(<CourseOfferingsSearchBar />)

      expect(screen.getByTestId('FilterButton')).toBeVisible()
    })

    it('should shows add course offering button', () => {
      render(<CourseOfferingsSearchBar />)

      expect(screen.getByTestId('AddCourseOfferingButton')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should push to correct destination when searched', async () => {
      const { user } = render(<CourseOfferingsSearchBar />)

      await user.type(screen.getByLabelText(/search/i), 'kelas a')
      await user.keyboard('{Enter}')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/course-offerings?pageSize=10&page=1&search=kelas+a',
      )
    })

    it('should clear search input and push new route when clear search button is pressed', async () => {
      const { user } = render(<CourseOfferingsSearchBar />)

      await user.type(screen.getByLabelText(/search/i), 'kelas a')

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('kelas a')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/course-offerings?pageSize=10&page=1',
      )
    })

    it('should clear prefilled search input and push new route when clear search button is pressed', async () => {
      const { user } = render(
        <CourseOfferingsSearchBar initialParams={{ search: 'kelas a' }} />,
      )

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('kelas a')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/course-offerings?pageSize=10&page=1',
      )
    })

    it('should preserve active filters when clearing search input', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'kelas a',
          termId: 'term-1',
          courseId: 'course-1',
        }),
      )

      const { user } = render(
        <CourseOfferingsSearchBar initialParams={{ search: 'kelas a' }} />,
      )

      await user.click(screen.getByRole('button', { name: /hapus/i }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/course-offerings?page=1&pageSize=25&termId=term-1&courseId=course-1',
      )
    })
  })
})
