import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import { createCourseOfferingAction } from '@/lib/course-offerings/course-offerings.action'
import type { ActionState } from '@/lib/common/types'
import type { CourseOffering } from '@/lib/course-offerings/course-offering.types'
import type { CreateCourseOfferingRequest } from '@/lib/course-offerings/course-offerings.schema'
import { TermStatus, type Term } from '@/lib/terms/term.types'
import { CourseType, type Course } from '@/lib/courses/course.types'
import CourseOfferingForm from './course-offering-form'

vi.mock('@/lib/course-offerings/course-offerings.action', () => ({
  createCourseOfferingAction: vi.fn(),
}))

const terms: Term[] = [
  {
    id: 'term-1',
    academicYearId: 'ay-1',
    name: 'Semester Ganjil 2026/2027',
    startDate: '2026-08-01',
    endDate: '2026-12-31',
    status: TermStatus.active,
  },
]

const courses: Course[] = [
  {
    id: 'course-1',
    code: 'IF101',
    name: 'Algoritma dan Pemrograman',
    credits: 3,
    semester: 1,
    courseType: CourseType.mandatory,
    programId: 'program-1',
  },
]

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
          programId: 'program-1',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
}))

describe('CourseOfferingForm', () => {
  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /buat kelas/i }))
  }

  async function selectTerm(user: UserEvent, termName: string) {
    await user.click(screen.getByRole('combobox', { name: 'Pilih semester' }))
    await user.click(screen.getByRole('option', { name: termName }))
  }

  async function selectCourse(user: UserEvent, courseLabel: string) {
    await user.click(
      screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
    )
    await user.click(screen.getByRole('option', { name: courseLabel }))
  }

  async function inputName(user: UserEvent, name: string) {
    const inputEl = screen.getByLabelText(/nama kelas/i)
    await user.type(inputEl, name)
    return inputEl
  }

  describe('Render', () => {
    it('should show all fields in order', () => {
      render(<CourseOfferingForm />)

      const termEl = screen.getByRole('combobox', {
        name: 'Pilih semester',
      })
      const courseEl = screen.getByRole('combobox', {
        name: 'Pilih mata kuliah',
      })
      const nameEl = screen.getByLabelText(/nama kelas/i)
      const submitBtn = screen.getByRole('button', { name: /buat kelas/i })

      expect(termEl).toBeVisible()
      expect(courseEl).toBeVisible()
      expect(nameEl).toBeVisible()
      expect(screen.getByPlaceholderText('Kelas A')).toBeVisible()
      expect(submitBtn).toBeVisible()

      expect(
        termEl.compareDocumentPosition(courseEl) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(
        courseEl.compareDocumentPosition(nameEl) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
      expect(
        nameEl.compareDocumentPosition(submitBtn) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    })

    it('should disable save button and show spinner when pending', async () => {
      let resolveAction!: (v: ActionState<unknown, CourseOffering>) => void
      vi.mocked(createCourseOfferingAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<CourseOfferingForm />)

      await selectTerm(user, terms[0].name)
      await selectCourse(user, `${courses[0].code} - ${courses[0].name}`)
      await inputName(user, 'Kelas A')
      await clickSubmit(user)

      expect(screen.getByRole('button', { name: /buat kelas/i })).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({
          data: {
            id: 'id',
            termId: terms[0].id,
            courseId: courses[0].id,
            name: 'Kelas A',
          },
        })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat kelas/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation errors when submit with empty form', async () => {
      const { user } = render(<CourseOfferingForm />)

      await clickSubmit(user)

      const errorMessages = screen.getAllByText('Wajib diisi')
      expect(errorMessages).toHaveLength(3)
      expect(createCourseOfferingAction).not.toHaveBeenCalled()
    })

    it('should show error toast when createCourseOfferingAction is failed', async () => {
      vi.mocked(createCourseOfferingAction).mockResolvedValue({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<CourseOfferingForm />)

      await selectTerm(user, terms[0].name)
      await selectCourse(user, `${courses[0].code} - ${courses[0].name}`)
      await inputName(user, 'Kelas A')
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Error title')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEl).getByText('Error detail')).toBeVisible(),
      )
    })

    it('should show success toast when createCourseOfferingAction is success', async () => {
      vi.mocked(createCourseOfferingAction).mockResolvedValue({
        data: {
          id: 'id',
          termId: terms[0].id,
          courseId: courses[0].id,
          name: 'Kelas A',
        },
      })

      const { user } = render(<CourseOfferingForm />)

      await selectTerm(user, terms[0].name)
      await selectCourse(user, `${courses[0].code} - ${courses[0].name}`)
      await inputName(user, 'Kelas A')
      await clickSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Kelas A berhasil dibuat'),
        ).toBeVisible(),
      )
    })
  })

  describe('Interactions', () => {
    it('allows inputting class name', async () => {
      const { user } = render(<CourseOfferingForm />)

      const nameEl = await inputName(user, 'Kelas B')

      expect(nameEl).toHaveValue('Kelas B')
    })

    it('should call createCourseOfferingAction with correct data', async () => {
      const { user } = render(<CourseOfferingForm />)

      await selectTerm(user, terms[0].name)
      await selectCourse(user, `${courses[0].code} - ${courses[0].name}`)
      await inputName(user, 'Kelas B')
      await clickSubmit(user)

      const expectedArgs: CreateCourseOfferingRequest = {
        termId: terms[0].id,
        courseId: courses[0].id,
        name: 'Kelas B',
      }
      expect(createCourseOfferingAction).toHaveBeenCalledExactlyOnceWith(
        expectedArgs,
      )
    })
  })
})
