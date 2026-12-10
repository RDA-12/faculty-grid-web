import { useCourses } from '@/lib/courses/courses.hook'
import {
  CourseDeliveryType,
  CourseType,
  type Course,
} from '@/lib/courses/course.types'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '../../../test/rtl-helper'
import CoursesCombobox from './courses-combobox'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'

vi.mock('@/lib/courses/courses.hook', () => ({
  useCourses: vi.fn(),
}))

describe('CoursesCombobox', () => {
  const courses: Course[] = Array.from({ length: 5 }, (_, index) => ({
    id: `${index}`,
    code: `IF10${index}`,
    name: `Mata Kuliah ${index}`,
    credits: 3,
    semester: 1,
    courseType: CourseType.mandatory,
    deliveryType: CourseDeliveryType.theory,
    programId: 'program-1',
  }))
  const useCoursesMock = vi.fn().mockReturnValue({
    courses: {
      data: courses,
      pagination: {
        page: 1,
        pageSize: 5,
        total: 5,
      },
    },
  })

  beforeEach(() => {
    vi.mocked(useCourses).mockImplementation(useCoursesMock)
  })

  describe('Render', () => {
    it('should shows combobox input', () => {
      render(<CoursesCombobox />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
      ).toBeVisible()
    })

    it('should shows selected value in combobox input', async () => {
      const { user } = render(<CoursesCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih mata kuliah',
      })
      expect(comboboxEl).toBeVisible()

      await user.click(comboboxEl)
      await user.click(
        screen.getByRole('option', {
          name: `${courses[0].code} - ${courses[0].name}`,
        }),
      )

      await waitFor(() =>
        expect(comboboxEl).toHaveValue(
          `${courses[0].code} - ${courses[0].name}`,
        ),
      )
    })

    it('should show controlled value when provided', () => {
      render(<CoursesCombobox value={courses[2]} />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih mata kuliah',
      })
      expect(comboboxEl).toHaveValue(`${courses[2].code} - ${courses[2].name}`)
    })

    it('should show controlled value even when not present in fetched page', () => {
      const outsideValue: Course = {
        id: 'outside-id',
        code: 'IF999',
        name: 'Mata Kuliah Luar Halaman',
        credits: 2,
        semester: 2,
        courseType: CourseType.elective,
        deliveryType: CourseDeliveryType.theory,
        programId: 'program-1',
      }
      render(<CoursesCombobox value={outsideValue} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
      ).toHaveValue(`${outsideValue.code} - ${outsideValue.name}`)
    })

    it('should disable input and show spinner when isLoading is true', () => {
      render(<CoursesCombobox isLoading={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
    })

    it('should hide clear button when disabled is true', () => {
      render(<CoursesCombobox value={courses[0]} disabled={true} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
      ).toBeDisabled()
      expect(
        screen.queryByRole('button', { name: /clear/i }),
      ).not.toBeInTheDocument()
    })
  })

  describe('Interactions', () => {
    it('should filter by active programId when in program scope', async () => {
      const { user } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'program', programId: 'prog-1' }}
        >
          <CoursesCombobox />
        </DashboardScopeProvider>,
      )

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih mata kuliah',
      })
      await user.type(comboboxEl, 'search')

      await waitFor(() =>
        expect(useCoursesMock).toHaveBeenLastCalledWith(undefined, {
          search: 'search',
          programId: 'prog-1',
        }),
      )
    })

    it('should calls useCourses with correct search', async () => {
      const { user } = render(<CoursesCombobox />)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih mata kuliah',
      })

      await user.type(comboboxEl, 'search')

      await waitFor(() =>
        expect(useCoursesMock).toHaveBeenLastCalledWith(undefined, {
          search: 'search',
        }),
      )
    })

    it('should calls onValueChange when selected course is changed', async () => {
      let changedCourse: Course | null | undefined
      const { user } = render(
        <CoursesCombobox
          onValueChange={(course) => {
            changedCourse = course
          }}
        />,
      )

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih mata kuliah',
      })
      await user.click(comboboxEl)

      await user.click(
        screen.getByRole('option', {
          name: `${courses[0].code} - ${courses[0].name}`,
        }),
      )
      await waitFor(() => expect(changedCourse).toStrictEqual(courses[0]))

      await user.click(comboboxEl)
      await user.click(
        screen.getByRole('option', {
          name: `${courses[1].code} - ${courses[1].name}`,
        }),
      )
      await waitFor(() => expect(changedCourse).toStrictEqual(courses[1]))

      await user.click(screen.getByRole('button', { name: /clear/i }))
      await waitFor(() => expect(changedCourse).toBeNull())
    })
  })
})
