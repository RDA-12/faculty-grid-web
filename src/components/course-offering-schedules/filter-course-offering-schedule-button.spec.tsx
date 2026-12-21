import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import { useCourseOfferings } from '@/lib/course-offerings/course-offerings.hook'
import { useLecturers } from '@/lib/lecturers/lecturers.hook'
import { useRooms } from '@/lib/rooms/rooms.hook'
import { useTerm, useTerms } from '@/lib/terms/terms.hook'
import FilterCourseOfferingScheduleButton from './filter-course-offering-schedule-button'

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

vi.mock('@/lib/course-offerings/course-offerings.hook', () => ({
  useCourseOfferings: vi.fn(),
}))

vi.mock('@/lib/lecturers/lecturers.hook', () => ({
  useLecturers: vi.fn(),
}))

vi.mock('@/lib/rooms/rooms.hook', () => ({
  useRooms: vi.fn(),
}))

describe('FilterCourseOfferingScheduleButton', () => {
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
    vi.mocked(useCourseOfferings).mockReturnValue({
      courseOfferings: {
        data: [],
        pagination: { page: 1, pageSize: 10, total: 0 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useLecturers).mockReturnValue({
      lecturers: { data: [], pagination: { page: 1, pageSize: 10, total: 0 } },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useRooms).mockReturnValue({
      rooms: { data: [], pagination: { page: 1, pageSize: 10, total: 0 } },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
  })

  describe('Render', () => {
    it('should render filter button without badge when no filters are active', () => {
      render(<FilterCourseOfferingScheduleButton />)

      const button = screen.getByTestId('FilterButton')
      expect(button).toBeVisible()
      expect(button.querySelector('[data-slot="badge"]')).toBeNull()
    })

    it('should show badge count 6 when all schedule filters are active', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          termId: 'term-1',
          courseOfferingId: 'offering-1',
          lecturerId: 'lecturer-1',
          roomId: 'room-1',
          dateFrom: '2026-09-01',
          dateTo: '2026-09-30',
        }),
      )

      render(<FilterCourseOfferingScheduleButton />)

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('6')
    })
  })

  describe('Interactions', () => {
    it('should show CourseOfferingScheduleFilterForm when pressed', async () => {
      const { user } = render(<FilterCourseOfferingScheduleButton />)

      await user.click(screen.getByTestId('FilterButton'))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(
        screen.getByRole('heading', { name: 'Filter Jadwal Perkuliahan' }),
      ).toBeVisible()
      expect(
        screen.getByTestId('CourseOfferingScheduleFilterForm'),
      ).toBeVisible()
    })

    it('should close dialog when CourseOfferingScheduleFilterForm is submitted', async () => {
      const { user } = render(<FilterCourseOfferingScheduleButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('should close dialog when Reset is pressed inside CourseOfferingScheduleFilterForm', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          termId: 'term-1',
        }),
      )

      const { user } = render(<FilterCourseOfferingScheduleButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })
})
