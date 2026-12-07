import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor } from '../../../test/rtl-helper'
import CourseOfferingSchedulesList from './course-offering-schedules-list'
import type { PaginatedData } from '@/lib/common/pagination'
import type { CourseOfferingSchedule } from '@/lib/course-offering-schedules/course-offering-schedule.types'
import {
  getCourseOfferingSchedulesQuery,
  type GetCourseOfferingSchedulesQueryResult,
} from '@/lib/course-offering-schedules/course-offering-schedules.query'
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
vi.mock(
  '@/lib/course-offering-schedules/course-offering-schedules.query',
  () => ({
    getCourseOfferingSchedulesQuery: vi.fn().mockResolvedValue({
      data: {
        data: [],
        pagination: { page: 1, pageSize: 10, total: 0 },
      },
    }),
  }),
)

describe('CourseOfferingSchedulesList', () => {
  const initialData: PaginatedData<CourseOfferingSchedule> = {
    data: [
      {
        id: 'schedule-1',
        courseOffering: {
          id: 'offering-1',
          name: 'Kelas A',
          courseId: 'course-1',
          courseName: 'Algoritma dan Pemrograman',
        },
        weekNumber: 1,
        date: '2026-12-08',
        startTime: '08:30',
        endTime: '10:00',
        lecturer: {
          id: 'lecturer-1',
          displayName: 'Dr. Budi Santoso, M.T.',
        },
        room: {
          id: 'room-1',
          name: 'Ruang 101',
        },
      },
    ],
    pagination: {
      page: 1,
      pageSize: 10,
      total: 10,
    },
  }
  const initial: GetCourseOfferingSchedulesQueryResult = {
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
    it('should shows CourseOfferingSchedulesTable when getCourseOfferingSchedulesQuery is success', () => {
      render(<CourseOfferingSchedulesList initial={initial} />)

      expect(screen.getByTestId('CourseOfferingSchedulesTable')).toBeVisible()
    })

    it('should shows error text when getCourseOfferingSchedulesQuery is failed', () => {
      render(
        <CourseOfferingSchedulesList
          initial={{
            error: {
              status: 500,
              ...internalError.error,
            },
          }}
        />,
      )

      expect(
        screen.queryByTestId('CourseOfferingSchedulesTable'),
      ).not.toBeInTheDocument()
      expect(screen.getByText(internalError.error.title)).toBeVisible()
      expect(screen.getByText(internalError.error.detail)).toBeVisible()
      expect(screen.getByRole('button', { name: /coba lagi/i })).toBeVisible()
    })

    it('should redirect to logout when error is 401', () => {
      render(
        <CourseOfferingSchedulesList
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

    it('should show loading spinner when getCourseOfferingSchedulesQuery is pending', async () => {
      let resolveAction!: (v: GetCourseOfferingSchedulesQueryResult) => void
      vi.mocked(getCourseOfferingSchedulesQuery).mockImplementationOnce(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(
        <CourseOfferingSchedulesList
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
        <CourseOfferingSchedulesList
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
      const nextLink = screen.getByRole('link', { name: /selanjutnya/i })
      const prevLink = screen.getByRole('link', { name: /sebelumnya/i })
      expect(nextLink).toBeVisible()
      expect(prevLink).toBeVisible()
      expect(nextLink).toHaveAttribute(
        'href',
        '/dashboard/course-offering-schedules?page=3&pageSize=10',
      )
      expect(prevLink).toHaveAttribute(
        'href',
        '/dashboard/course-offering-schedules?page=1&pageSize=10',
      )
    })

    it('should shows disabled prev when there is no prev page', () => {
      render(
        <CourseOfferingSchedulesList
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
        <CourseOfferingSchedulesList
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
    it('allows try again to load getCourseOfferingSchedulesQuery', async () => {
      const { user } = render(
        <CourseOfferingSchedulesList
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

      expect(getCourseOfferingSchedulesQuery).toHaveBeenCalledOnce()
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
        <CourseOfferingSchedulesList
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
          '/dashboard/course-offering-schedules?page=1&pageSize=25&search=algoritma',
        ),
      )
    })
  })
})
