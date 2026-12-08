import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import AddCourseOfferingButton from './add-course-offering-button'

vi.mock('@/lib/course-offerings/course-offerings.action', () => ({
  createCourseOfferingAction: vi.fn(),
  updateCourseOfferingAction: vi.fn(),
}))

vi.mock('@/lib/terms/terms.hook', () => ({
  useTerms: vi.fn().mockReturnValue({
    terms: {
      data: [
        {
          id: 'term-1',
          academicYearId: 'ay-1',
          name: 'Semester Ganjil 2026/2027',
          startDate: '2026-08-01',
          endDate: '2026-12-31',
          status: 'active',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useTerm: vi.fn().mockReturnValue({
    term: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

vi.mock('@/lib/courses/courses.hook', () => ({
  useCourses: vi.fn().mockReturnValue({
    courses: {
      data: [
        {
          id: 'course-1',
          code: 'IF101',
          name: 'Algoritma dan Pemrograman',
          credits: 3,
          semester: 1,
          courseType: 'mandatory',
          deliveryType: 'theory',
          programId: 'program-1',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useCourse: vi.fn().mockReturnValue({
    course: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('AddCourseOfferingButton', () => {
  const label = 'Tambah baru'

  describe('Render', () => {
    it('should shows add button', () => {
      render(<AddCourseOfferingButton label={label} />)

      expect(screen.getByRole('button', { name: label })).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should shows CourseOfferingForm when pressed', async () => {
      const { user } = render(<AddCourseOfferingButton />)

      await user.click(screen.getByRole('button', { name: label }))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(screen.getByText(/tambah kelas perkuliahan/i)).toBeVisible()
      expect(screen.getByTestId('CourseOfferingForm')).toBeVisible()
    })

    it('allows interaction with CourseOfferingForm', async () => {
      const { user } = render(<AddCourseOfferingButton />)

      await user.click(screen.getByRole('button', { name: label }))

      const inputEl = screen.getByLabelText(/nama kelas/i)
      await user.type(inputEl, 'Kelas A')
      expect(inputEl).toHaveValue('Kelas A')
    })
  })
})
