import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor } from '../../../test/rtl-helper'
import CoursesList from './courses-list'
import type { PaginatedData } from '@/lib/common/pagination'
import {
  CourseDeliveryType,
  CourseType,
  type Course,
} from '@/lib/courses/course.types'
import {
  getCoursesQuery,
  type GetCoursesQueryResult,
} from '@/lib/courses/courses.query'
import { internalError } from '../../../test/mock/http-response/common.response'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'

vi.mock('next/navigation', async (importOriginal) => {
  const original: object = await importOriginal()
  return {
    ...original,
    useRouter: vi.fn(),
    useSearchParams: vi.fn(),
  }
})
vi.mock('@/lib/courses/courses.query', () => ({
  getCoursesQuery: vi.fn().mockResolvedValue({
    data: {
      data: [],
      pagination: { page: 1, pageSize: 5, total: 0 },
    },
  }),
}))
vi.mock('@/lib/courses/courses.action', () => ({
  createCourseAction: vi.fn(),
  updateCourseAction: vi.fn(),
  deleteCourseAction: vi.fn(),
}))

describe('CoursesList', () => {
  const initialData: PaginatedData<Course> = {
    data: [
      {
        id: 'id',
        code: 'IF101',
        name: 'Algoritma dan Pemrograman',
        credits: 3,
        semester: 1,
        courseType: CourseType.mandatory,
        deliveryType: CourseDeliveryType.theory,
        programId: 'program-1',
      },
    ],
    pagination: {
      page: 1,
      pageSize: 10,
      total: 10,
    },
  }
  const initial: GetCoursesQueryResult = {
    data: initialData,
  }
  const replaceMock = vi.fn().mockReturnValue({})
  const pushMock = vi.fn().mockReturnValue({})
  const useRouterMock: unknown = {
    replace: replaceMock,
    push: pushMock,
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(useSearchParams).mockImplementation(
      () => new ReadonlyURLSearchParams({ page: '1', pageSize: '10' }),
    )
  })

  describe('Render', () => {
    it('should shows CoursesTable when getCoursesQuery is success', () => {
      render(<CoursesList initial={initial} />)

      expect(screen.getByTestId('CoursesTable')).toBeVisible()
    })

    it('should error text when getCoursesQuery is failed', () => {
      render(
        <CoursesList
          initial={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      expect(screen.queryByTestId('CoursesTable')).not.toBeInTheDocument()
      expect(screen.getByText(internalError.error.title)).toBeVisible()
      expect(screen.getByText(internalError.error.detail)).toBeVisible()
      expect(screen.getByRole('button', { name: /coba lagi/i })).toBeVisible()
    })

    it('should redirect to logout when error is 401', () => {
      render(
        <CoursesList
          initial={{
            error: {
              status: 401,
              ...internalError.error,
            },
          }}
        />,
      )

      expect(replaceMock).toHaveBeenCalledExactlyOnceWith('/api/auth/logout')
    })

    it('should show loading spinner when getCoursesQuery is pending', async () => {
      let resolveAction!: (v: GetCoursesQueryResult) => void
      vi.mocked(getCoursesQuery).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(
        <CoursesList
          initial={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      await user.click(screen.getByRole('button', { name: /coba lagi/i }))

      await waitFor(() => expect(screen.getByRole('status')).toBeVisible())

      await act(async () => {
        resolveAction({
          data: {
            data: [],
            pagination: {
              page: 1,
              pageSize: 10,
              total: 0,
            },
          },
        })
      })

      await waitFor(() =>
        expect(screen.queryByRole('status')).not.toBeInTheDocument(),
      )
    })

    it('should shows pagination', () => {
      render(
        <CoursesList
          initial={{
            data: {
              ...initialData,
              pagination: { page: 2, pageSize: 5, total: 100 },
            },
          }}
        />,
      )

      expect(
        screen.getByRole('combobox', { name: /data per halaman/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('navigation', { name: /pagination/i }),
      ).toBeVisible()
      expect(screen.getByRole('link', { name: /selanjutnya/i })).toBeVisible()
      expect(screen.getByRole('link', { name: /sebelumnya/i })).toBeVisible()
    })

    it('should shows disabled prev when there is no prev page', () => {
      render(
        <CoursesList
          initial={{
            data: {
              ...initialData,
              pagination: { page: 1, pageSize: 5, total: 100 },
            },
          }}
        />,
      )

      expect(
        screen.getByRole('combobox', { name: /data per halaman/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('navigation', { name: /pagination/i }),
      ).toBeVisible()
      expect(screen.getByRole('button', { name: /sebelumnya/i })).toBeDisabled()
    })

    it('should shows disabled next when there is no next page', () => {
      render(
        <CoursesList
          initial={{
            data: {
              ...initialData,
              pagination: { page: 2, pageSize: 5, total: 10 },
            },
          }}
        />,
      )

      expect(
        screen.getByRole('combobox', { name: /data per halaman/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('navigation', { name: /pagination/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('button', { name: /selanjutnya/i }),
      ).toBeDisabled()
    })
  })

  describe('Interactions', () => {
    it('allows try again to load getCoursesQuery', async () => {
      const { user } = render(
        <CoursesList
          initial={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      const buttonEl = screen.getByRole('button', { name: /coba lagi/i })
      expect(buttonEl).toBeVisible()

      await user.click(buttonEl)

      expect(getCoursesQuery).toHaveBeenCalledOnce()
    })

    it('allows changing page size', async () => {
      vi.mocked(useSearchParams).mockReturnValueOnce(
        new ReadonlyURLSearchParams({
          page: '1',
          pageSize: '10',
          search: 'algoritma',
        }),
      )
      const { user } = render(
        <CoursesList
          initial={{
            data: {
              ...initialData,
              pagination: {
                page: 1,
                pageSize: 10,
                total: 10,
              },
            },
          }}
        />,
      )

      const pageSelectorEl = screen.getByRole('combobox', {
        name: /data per halaman/i,
      })
      expect(pageSelectorEl).toBeVisible()
      await user.click(pageSelectorEl)
      const optionEl = screen.getByRole('option', { name: '25', hidden: true })
      await waitFor(() => expect(optionEl).toBeVisible())
      await user.click(optionEl)

      await waitFor(() =>
        expect(pushMock).toHaveBeenCalledExactlyOnceWith(
          `/dashboard/courses?page=1&pageSize=25&search=algoritma`,
        ),
      )
    })
  })
})
