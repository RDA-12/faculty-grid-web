import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import { useCourse, useCourses } from '@/lib/courses/courses.hook'
import { CourseDeliveryType, CourseType } from '@/lib/courses/course.types'
import { useTerm, useTerms } from '@/lib/terms/terms.hook'
import { TermStatus } from '@/lib/terms/term.types'
import CourseOfferingFilterForm from './course-offering-filter-form'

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

describe('CourseOfferingFilterForm', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
  }
  const term1 = {
    id: 'term-1',
    academicYearId: 'year-1',
    name: 'Semester Ganjil',
    startDate: '2026-08-01',
    endDate: '2026-12-31',
    status: TermStatus.active,
  }
  const course1 = {
    id: 'course-1',
    programId: 'program-1',
    code: 'IF101',
    name: 'Algoritma dan Pemrograman',
    credits: 3,
    semester: 1,
    courseType: CourseType.mandatory,
    deliveryType: CourseDeliveryType.theory,
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(useSearchParams).mockReturnValue(
      new ReadonlyURLSearchParams({ pageSize: '10' }),
    )
    vi.mocked(useTerms).mockReturnValue({
      terms: {
        data: [term1],
        pagination: { page: 1, pageSize: 10, total: 1 },
      },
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
      courses: {
        data: [course1],
        pagination: { page: 1, pageSize: 10, total: 1 },
      },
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
    it('should render Semester and Mata Kuliah fields and action buttons', () => {
      render(<CourseOfferingFilterForm />)

      expect(screen.getByTestId('CourseOfferingFilterForm')).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
      ).toBeVisible()
      expect(screen.getByRole('button', { name: 'Reset' })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Terapkan' })).toBeVisible()
    })

    it('should prefill active filter values from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          termId: 'term-1',
          courseId: 'course-1',
        }),
      )
      vi.mocked(useTerm).mockReturnValue({
        term: term1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useCourse).mockReturnValue({
        course: course1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<CourseOfferingFilterForm />)

      expect(useTerm).toHaveBeenCalledWith('term-1')
      expect(useCourse).toHaveBeenCalledWith('course-1')
      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).toHaveValue('Semester Ganjil')
      expect(
        screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
      ).toHaveValue('IF101 - Algoritma dan Pemrograman')
    })
  })

  describe('Interactions', () => {
    it('should update URL with selected filters, reset page to 1, preserve search and pageSize, and call onComplete on submit', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'kelas',
        }),
      )

      const { user } = render(
        <CourseOfferingFilterForm onComplete={onComplete} />,
      )

      await user.click(screen.getByRole('combobox', { name: 'Pilih semester' }))
      await user.click(screen.getByRole('option', { name: 'Semester Ganjil' }))

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
      )
      await user.click(
        screen.getByRole('option', {
          name: 'IF101 - Algoritma dan Pemrograman',
        }),
      )

      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/course-offerings?page=1&pageSize=25&search=kelas&termId=term-1&courseId=course-1',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should clear only filter params, reset page to 1, preserve search and pageSize, and call onComplete on Reset', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'kelas',
          termId: 'term-1',
          courseId: 'course-1',
        }),
      )
      vi.mocked(useTerm).mockReturnValue({
        term: term1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useCourse).mockReturnValue({
        course: course1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      const { user } = render(
        <CourseOfferingFilterForm onComplete={onComplete} />,
      )

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/course-offerings?page=1&pageSize=25&search=kelas',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })
})
