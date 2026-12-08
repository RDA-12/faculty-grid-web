import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import {
  createCourseOfferingAction,
  updateCourseOfferingAction,
} from '@/lib/course-offerings/course-offerings.action'
import type { ActionState } from '@/lib/common/types'
import { useQueryResultEffect } from '@/lib/common/use-query-result'
import type { CourseOffering } from '@/lib/course-offerings/course-offering.types'
import type {
  CreateCourseOfferingRequest,
  UpdateCourseOfferingRequest,
} from '@/lib/course-offerings/course-offerings.schema'
import { TermStatus, type Term } from '@/lib/terms/term.types'
import {
  CourseDeliveryType,
  CourseType,
  type Course,
} from '@/lib/courses/course.types'
import { useTerm } from '@/lib/terms/terms.hook'
import { useCourse } from '@/lib/courses/courses.hook'
import CourseOfferingForm from './course-offering-form'

vi.mock('@/lib/course-offerings/course-offerings.action', () => ({
  createCourseOfferingAction: vi.fn(),
  updateCourseOfferingAction: vi.fn(),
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
  {
    id: 'term-2',
    academicYearId: 'ay-1',
    name: 'Semester Genap 2026/2027',
    startDate: '2027-02-01',
    endDate: '2027-06-30',
    status: TermStatus.planned,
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
    deliveryType: CourseDeliveryType.theory,
    programId: 'program-1',
  },
  {
    id: 'course-2',
    code: 'IF102',
    name: 'Struktur Data',
    credits: 3,
    semester: 2,
    courseType: CourseType.mandatory,
    deliveryType: CourseDeliveryType.theory,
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
        {
          id: 'term-2',
          academicYearId: 'ay-1',
          name: 'Semester Genap 2026/2027',
          startDate: '2027-02-01',
          endDate: '2027-06-30',
          status: 'planned',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 2 },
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
        {
          id: 'course-2',
          code: 'IF102',
          name: 'Struktur Data',
          credits: 3,
          semester: 2,
          courseType: 'mandatory',
          deliveryType: 'theory',
          programId: 'program-1',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 2 },
    },
  }),
  useCourse: vi.fn().mockReturnValue({
    course: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('CourseOfferingForm', () => {
  beforeEach(() => {
    vi.mocked(useTerm).mockReturnValue({
      term: null,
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
            course: {
              id: courses[0].id,
              name: courses[0].name,
            },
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
          course: {
            id: courses[0].id,
            name: courses[0].name,
          },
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

  describe('Update mode', () => {
    const initialData: CourseOffering = {
      id: 'offering-1',
      termId: terms[0].id,
      course: {
        id: courses[0].id,
        name: courses[0].name,
      },
      name: 'Kelas A',
    }

    async function clickUpdateSubmit(user: UserEvent) {
      await user.click(screen.getByRole('button', { name: /perbarui kelas/i }))
    }

    it('should prefill all fields', () => {
      vi.mocked(useTerm).mockReturnValue({
        term: terms[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useCourse).mockReturnValue({
        course: courses[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<CourseOfferingForm initialData={initialData} />)

      expect(useTerm).toHaveBeenCalledWith(
        initialData.termId,
        expect.objectContaining({ onResult: expect.any(Function) }),
      )
      expect(useCourse).toHaveBeenCalledWith(
        initialData.course.id,
        expect.objectContaining({ onResult: expect.any(Function) }),
      )
      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).toHaveValue(terms[0].name)
      expect(
        screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
      ).toHaveValue(`${courses[0].code} - ${courses[0].name}`)
      expect(screen.getByLabelText(/nama kelas/i)).toHaveValue(initialData.name)
      expect(
        screen.getByRole('button', { name: /perbarui kelas/i }),
      ).toBeVisible()
    })

    it('should disable term combobox with spinner and disable save button while loading term', () => {
      vi.mocked(useTerm).mockReturnValue({
        term: null,
        error: null,
        isLoading: true,
        refresh: vi.fn(),
      })
      vi.mocked(useCourse).mockReturnValue({
        course: courses[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<CourseOfferingForm initialData={initialData} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).toBeDisabled()
      expect(
        screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
      ).not.toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
      expect(
        screen.getByRole('button', { name: /perbarui kelas/i }),
      ).toBeDisabled()
    })

    it('should disable course combobox with spinner and disable save button while loading course', () => {
      vi.mocked(useTerm).mockReturnValue({
        term: terms[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useCourse).mockReturnValue({
        course: null,
        error: null,
        isLoading: true,
        refresh: vi.fn(),
      })

      render(<CourseOfferingForm initialData={initialData} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih semester' }),
      ).not.toBeDisabled()
      expect(
        screen.getByRole('combobox', { name: 'Pilih mata kuliah' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
      expect(
        screen.getByRole('button', { name: /perbarui kelas/i }),
      ).toBeDisabled()
    })

    it('should show error toast with retry action when loading term fails', async () => {
      const refreshMock = vi.fn()
      const termErrorResult: ActionState<null, Term> = {
        error: {
          status: 500,
          title: 'Internal error',
          detail: 'Failed to load term',
        },
      }
      vi.mocked(useTerm).mockImplementation((_id, options) => {
        useQueryResultEffect(
          termErrorResult,
          false,
          refreshMock,
          options?.onResult,
        )
        return {
          term: null,
          error: termErrorResult.error!,
          isLoading: false,
          refresh: refreshMock,
        }
      })
      vi.mocked(useCourse).mockReturnValue({
        course: courses[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<CourseOfferingForm initialData={initialData} />)

      expect(
        screen.getByRole('button', { name: /perbarui kelas/i }),
      ).toBeDisabled()

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Internal error')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Failed to load term')).toBeVisible()

      fireEvent.click(
        within(regionEl).getByRole('button', { name: /coba lagi/i }),
      )
      expect(refreshMock).toHaveBeenCalledOnce()
    })

    it('should show error toast with retry action when loading course fails', async () => {
      const refreshMock = vi.fn()
      const courseErrorResult: ActionState<null, Course> = {
        error: {
          status: 500,
          title: 'Internal error',
          detail: 'Failed to load course',
        },
      }
      vi.mocked(useTerm).mockReturnValue({
        term: terms[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useCourse).mockImplementation((_id, options) => {
        useQueryResultEffect(
          courseErrorResult,
          false,
          refreshMock,
          options?.onResult,
        )
        return {
          course: null,
          error: courseErrorResult.error!,
          isLoading: false,
          refresh: refreshMock,
        }
      })

      render(<CourseOfferingForm initialData={initialData} />)

      expect(
        screen.getByRole('button', { name: /perbarui kelas/i }),
      ).toBeDisabled()

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Internal error')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Failed to load course')).toBeVisible()

      fireEvent.click(
        within(regionEl).getByRole('button', { name: /coba lagi/i }),
      )
      expect(refreshMock).toHaveBeenCalledOnce()
    })

    it('should disable save button and show spinner when update is pending', async () => {
      vi.mocked(useTerm).mockReturnValue({
        term: terms[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useCourse).mockReturnValue({
        course: courses[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      let resolveAction!: (
        v: ActionState<UpdateCourseOfferingRequest, CourseOffering>,
      ) => void
      vi.mocked(updateCourseOfferingAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<CourseOfferingForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      const saveBtn = screen.getByRole('button', { name: /perbarui kelas/i })
      expect(saveBtn).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: initialData })
      })

      await waitFor(() => expect(saveBtn).not.toBeDisabled())
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation errors when required fields are cleared in update mode', async () => {
      vi.mocked(useTerm).mockReturnValue({
        term: terms[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useCourse).mockReturnValue({
        course: courses[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      const { user } = render(<CourseOfferingForm initialData={initialData} />)

      await user.clear(screen.getByLabelText(/nama kelas/i))
      await clickUpdateSubmit(user)

      expect(screen.getByText('Wajib diisi')).toBeVisible()
      expect(updateCourseOfferingAction).not.toHaveBeenCalled()
    })

    it('should call updateCourseOfferingAction with updated values', async () => {
      vi.mocked(useTerm).mockReturnValue({
        term: terms[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useCourse).mockReturnValue({
        course: courses[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateCourseOfferingAction).mockResolvedValue({
        data: {
          id: initialData.id,
          termId: terms[1].id,
          course: {
            id: courses[1].id,
            name: courses[1].name,
          },
          name: 'Kelas B',
        },
      })

      const { user } = render(<CourseOfferingForm initialData={initialData} />)

      await selectTerm(user, terms[1].name)
      await selectCourse(user, `${courses[1].code} - ${courses[1].name}`)
      const nameEl = screen.getByLabelText(/nama kelas/i)
      await user.clear(nameEl)
      await user.type(nameEl, 'Kelas B')
      await clickUpdateSubmit(user)

      expect(updateCourseOfferingAction).toHaveBeenCalledExactlyOnceWith(
        initialData.id,
        {
          termId: terms[1].id,
          courseId: courses[1].id,
          name: 'Kelas B',
        },
      )
    })

    it('should show error toast when updateCourseOfferingAction fails', async () => {
      vi.mocked(useTerm).mockReturnValue({
        term: terms[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useCourse).mockReturnValue({
        course: courses[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateCourseOfferingAction).mockResolvedValue({
        error: {
          status: 404,
          title: 'Not found',
          detail: 'Course offering not found',
        },
      })

      const { user } = render(<CourseOfferingForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Not found')).toBeVisible(),
      )
      expect(
        within(regionEl).getByText('Course offering not found'),
      ).toBeVisible()
    })

    it('should show success toast when updateCourseOfferingAction succeeds', async () => {
      vi.mocked(useTerm).mockReturnValue({
        term: terms[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useCourse).mockReturnValue({
        course: courses[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateCourseOfferingAction).mockResolvedValue({
        data: {
          ...initialData,
          name: 'Kelas B',
        },
      })

      const { user } = render(<CourseOfferingForm initialData={initialData} />)

      const nameEl = screen.getByLabelText(/nama kelas/i)
      await user.clear(nameEl)
      await user.type(nameEl, 'Kelas B')
      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Kelas B berhasil diperbarui'),
        ).toBeVisible(),
      )
    })
  })
})
