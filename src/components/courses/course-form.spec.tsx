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
  createCourseAction,
  updateCourseAction,
} from '@/lib/courses/courses.action'
import type { ActionState } from '@/lib/common/types'
import { useQueryResultEffect } from '@/lib/common/use-query-result'
import {
  CourseDeliveryType,
  CourseType,
  type Course,
} from '@/lib/courses/course.types'
import CourseForm from './course-form'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import type {
  CreateCourseRequest,
  UpdateCourseRequest,
} from '@/lib/courses/courses.schema'
import { ProgramDegreeLevel, type Program } from '@/lib/programs/program.types'
import { useProgram } from '@/lib/programs/programs.hook'

vi.mock('@/lib/courses/courses.action', () => ({
  createCourseAction: vi.fn(),
  updateCourseAction: vi.fn(),
}))

const programs: Program[] = [
  {
    id: 'program-1',
    name: 'Sistem Informasi',
    facultyId: 'faculty-1',
    degreeLevel: ProgramDegreeLevel.bachelor,
  },
]

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn().mockReturnValue({
    programs: {
      data: [
        {
          id: 'program-1',
          name: 'Sistem Informasi',
          facultyId: 'faculty-1',
          degreeLevel: 'bachelor',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useProgram: vi.fn().mockReturnValue({
    program: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('CourseForm', () => {
  beforeEach(() => {
    vi.mocked(useProgram).mockReturnValue({
      program: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
  })
  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /buat mata kuliah/i }))
  }

  async function selectProgram(user: UserEvent, programName: string) {
    await user.click(
      screen.getByRole('combobox', { name: 'Pilih program studi' }),
    )
    await user.click(screen.getByRole('option', { name: programName }))
  }

  async function inputCode(user: UserEvent, code: string) {
    const inputEl = screen.getByLabelText(/kode mata kuliah/i)
    await user.type(inputEl, code)
    return inputEl
  }

  async function inputName(user: UserEvent, name: string) {
    const inputEl = screen.getByLabelText(/nama mata kuliah/i)
    await user.type(inputEl, name)
    return inputEl
  }

  async function inputCredits(user: UserEvent, credits: string) {
    const inputEl = screen.getByLabelText(/sks/i)
    await user.type(inputEl, credits)
    return inputEl
  }

  async function inputSemester(user: UserEvent, semester: string) {
    const inputEl = screen.getByLabelText(/semester/i)
    await user.type(inputEl, semester)
    return inputEl
  }

  async function selectCourseType(user: UserEvent, typeName: string) {
    await user.click(
      screen.getByRole('combobox', { name: /jenis mata kuliah/i }),
    )
    await user.click(screen.getByRole('option', { name: typeName }))
  }

  async function selectDeliveryType(user: UserEvent, deliveryName: string) {
    await user.click(
      screen.getByRole('combobox', { name: /metode perkuliahan/i }),
    )
    await user.click(screen.getByRole('option', { name: deliveryName }))
  }

  describe('Render', () => {
    it('should show all fields with ProgramsCombobox first', () => {
      render(<CourseForm />)

      const programEl = screen.getByRole('combobox', {
        name: 'Pilih program studi',
      })
      const codeEl = screen.getByLabelText(/kode mata kuliah/i)
      const nameEl = screen.getByLabelText(/nama mata kuliah/i)
      const creditsEl = screen.getByLabelText(/sks/i)
      const semesterEl = screen.getByLabelText(/semester/i)
      const typeEl = screen.getByRole('combobox', {
        name: /jenis mata kuliah/i,
      })
      const deliveryEl = screen.getByRole('combobox', {
        name: /metode perkuliahan/i,
      })

      expect(programEl).toBeVisible()
      expect(codeEl).toBeVisible()
      expect(screen.getByPlaceholderText('IF101')).toBeVisible()
      expect(nameEl).toBeVisible()
      expect(
        screen.getByPlaceholderText('Algoritma dan Pemrograman'),
      ).toBeVisible()
      expect(creditsEl).toBeVisible()
      expect(screen.getByPlaceholderText('3')).toBeVisible()
      expect(semesterEl).toBeVisible()
      expect(screen.getByPlaceholderText('1')).toBeVisible()
      expect(typeEl).toBeVisible()
      expect(deliveryEl).toBeVisible()
      expect(
        screen.getByRole('button', { name: /buat mata kuliah/i }),
      ).toBeVisible()

      expect(
        programEl.compareDocumentPosition(codeEl) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    })

    it('should disable save button and show spinner when pending', async () => {
      let resolveAction!: (v: ActionState<unknown, Course>) => void
      vi.mocked(createCourseAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<CourseForm />)

      await selectProgram(user, programs[0].name)
      await inputCode(user, 'IF101')
      await inputName(user, 'Algoritma dan Pemrograman')
      await inputCredits(user, '3')
      await inputSemester(user, '1')
      await selectCourseType(user, 'Wajib')
      await selectDeliveryType(user, 'Teori')
      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat mata kuliah/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({
          data: {
            id: 'id',
            programId: programs[0].id,
            code: 'IF101',
            name: 'Algoritma dan Pemrograman',
            credits: 3,
            semester: 1,
            courseType: CourseType.mandatory,
            deliveryType: CourseDeliveryType.theory,
          },
        })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat mata kuliah/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation errors when submit with empty form', async () => {
      const { user } = render(<CourseForm />)

      await clickSubmit(user)

      const errorMessages = screen.getAllByText('Wajib diisi')
      expect(errorMessages.length).toBeGreaterThan(0)
    })

    it('should show validation errors for out-of-range credits and semester', async () => {
      const { user } = render(<CourseForm />)

      await selectProgram(user, programs[0].name)
      await inputCode(user, 'IF101')
      await inputName(user, 'Algoritma dan Pemrograman')
      await inputCredits(user, '0')
      await inputSemester(user, '17')
      await selectCourseType(user, 'Wajib')
      await selectDeliveryType(user, 'Teori')
      await clickSubmit(user)

      expect(screen.getByText('Minimal 1')).toBeVisible()
      expect(screen.getByText('Maksimal 16')).toBeVisible()
    })

    it('should show error toast when createCourseAction is failed', async () => {
      vi.mocked(createCourseAction).mockResolvedValue({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<CourseForm />)

      await selectProgram(user, programs[0].name)
      await inputCode(user, 'IF101')
      await inputName(user, 'Algoritma dan Pemrograman')
      await inputCredits(user, '3')
      await inputSemester(user, '1')
      await selectCourseType(user, 'Wajib')
      await selectDeliveryType(user, 'Teori')
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Error title')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEl).getByText('Error detail')).toBeVisible(),
      )
    })

    it('should show success toast when createCourseAction is success', async () => {
      vi.mocked(createCourseAction).mockResolvedValue({
        data: {
          id: 'id',
          programId: programs[0].id,
          code: 'IF101',
          name: 'Algoritma dan Pemrograman',
          credits: 3,
          semester: 1,
          courseType: CourseType.mandatory,
          deliveryType: CourseDeliveryType.theory,
        },
      })

      const { user } = render(<CourseForm />)

      await selectProgram(user, programs[0].name)
      await inputCode(user, 'IF101')
      await inputName(user, 'Algoritma dan Pemrograman')
      await inputCredits(user, '3')
      await inputSemester(user, '1')
      await selectCourseType(user, 'Wajib')
      await selectDeliveryType(user, 'Teori')
      await clickSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Algoritma dan Pemrograman berhasil dibuat'),
        ).toBeVisible(),
      )
    })
  })

  describe('Interactions', () => {
    it('allows inputting course fields', async () => {
      const { user } = render(<CourseForm />)

      const codeEl = await inputCode(user, 'IF202')
      const nameEl = await inputName(user, 'Struktur Data')
      const creditsEl = await inputCredits(user, '4')
      const semesterEl = await inputSemester(user, '3')

      expect(codeEl).toHaveValue('IF202')
      expect(nameEl).toHaveValue('Struktur Data')
      expect(creditsEl).toHaveValue(4)
      expect(semesterEl).toHaveValue(3)
    })

    it('should call createCourseAction with correct data', async () => {
      const { user } = render(<CourseForm />)

      await selectProgram(user, programs[0].name)
      await inputCode(user, 'IF101')
      await inputName(user, 'Algoritma dan Pemrograman')
      await inputCredits(user, '3')
      await inputSemester(user, '1')
      await selectCourseType(user, 'Pilihan')
      await selectDeliveryType(user, 'Praktikum')
      await clickSubmit(user)

      const expectedArgs: CreateCourseRequest = {
        programId: programs[0].id,
        code: 'IF101',
        name: 'Algoritma dan Pemrograman',
        credits: 3,
        semester: 1,
        courseType: CourseType.elective,
        deliveryType: CourseDeliveryType.labwork,
      }
      expect(createCourseAction).toHaveBeenCalledExactlyOnceWith(expectedArgs)
    })
  })

  describe('Update mode', () => {
    const initialData: Course = {
      id: 'course-1',
      programId: programs[0].id,
      code: 'IF101',
      name: 'Algoritma dan Pemrograman',
      credits: 3,
      semester: 1,
      courseType: CourseType.mandatory,
      deliveryType: CourseDeliveryType.theory,
    }

    async function clickUpdateSubmit(user: UserEvent) {
      await user.click(
        screen.getByRole('button', { name: /perbarui mata kuliah/i }),
      )
    }

    it('should prefill all fields', () => {
      vi.mocked(useProgram).mockReturnValue({
        program: programs[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<CourseForm initialData={initialData} />)

      expect(useProgram).toHaveBeenCalledWith(
        initialData.programId,
        expect.objectContaining({ onResult: expect.any(Function) }),
      )
      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toHaveValue(programs[0].name)
      expect(screen.getByLabelText(/kode mata kuliah/i)).toHaveValue(
        initialData.code,
      )
      expect(screen.getByLabelText(/nama mata kuliah/i)).toHaveValue(
        initialData.name,
      )
      expect(screen.getByLabelText(/sks/i)).toHaveValue(initialData.credits)
      expect(screen.getByLabelText(/semester/i)).toHaveValue(
        initialData.semester,
      )
      expect(screen.getAllByText('Wajib').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Teori').length).toBeGreaterThan(0)
      expect(
        screen.getByRole('button', { name: /perbarui mata kuliah/i }),
      ).toBeVisible()
    })

    it('should disable combobox with spinner and disable save button while loading program', () => {
      vi.mocked(useProgram).mockReturnValue({
        program: null,
        error: null,
        isLoading: true,
        refresh: vi.fn(),
      })

      render(<CourseForm initialData={initialData} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
      expect(
        screen.getByRole('button', { name: /perbarui mata kuliah/i }),
      ).toBeDisabled()
    })

    it('should show error toast with retry action when loading program fails', async () => {
      const refreshMock = vi.fn()
      const programErrorResult: ActionState<null, Program> = {
        error: {
          status: 500,
          title: 'Internal error',
          detail: 'Failed to load program',
        },
      }
      vi.mocked(useProgram).mockImplementation((_id, options) => {
        useQueryResultEffect(
          programErrorResult,
          false,
          refreshMock,
          options?.onResult,
        )
        return {
          program: null,
          error: programErrorResult.error!,
          isLoading: false,
          refresh: refreshMock,
        }
      })

      render(<CourseForm initialData={initialData} />)

      expect(
        screen.getByRole('button', { name: /perbarui mata kuliah/i }),
      ).toBeDisabled()

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Internal error')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Failed to load program')).toBeVisible()

      fireEvent.click(
        within(regionEl).getByRole('button', { name: /coba lagi/i }),
      )
      expect(refreshMock).toHaveBeenCalledOnce()
    })

    it('should disable save button and show spinner when update is pending', async () => {
      vi.mocked(useProgram).mockReturnValue({
        program: programs[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      let resolveAction!: (v: ActionState<UpdateCourseRequest, Course>) => void
      vi.mocked(updateCourseAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<CourseForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      expect(
        screen.getByRole('button', { name: /perbarui mata kuliah/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: initialData })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /perbarui mata kuliah/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should send unchanged fields along with updated name on PUT', async () => {
      vi.mocked(useProgram).mockReturnValue({
        program: programs[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateCourseAction).mockResolvedValueOnce({
        data: {
          ...initialData,
          name: 'Struktur Data',
        },
      })

      const { user } = render(<CourseForm initialData={initialData} />)

      const nameEl = screen.getByLabelText(/nama mata kuliah/i)
      await user.clear(nameEl)
      await user.type(nameEl, 'Struktur Data')
      await clickUpdateSubmit(user)

      expect(updateCourseAction).toHaveBeenCalledExactlyOnceWith(
        initialData.id,
        {
          programId: initialData.programId,
          code: initialData.code,
          name: 'Struktur Data',
          credits: initialData.credits,
          semester: initialData.semester,
          courseType: initialData.courseType,
          deliveryType: initialData.deliveryType,
        },
      )
    })

    it('should show error and success toasts on update', async () => {
      vi.mocked(useProgram).mockReturnValue({
        program: programs[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateCourseAction)
        .mockResolvedValueOnce({
          error: {
            status: 404,
            title: 'Not found',
            detail: 'Resource not found',
          },
        })
        .mockResolvedValueOnce({
          data: {
            ...initialData,
            name: 'Struktur Data',
          },
        })

      const { user } = render(<CourseForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Not found')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Resource not found')).toBeVisible()

      const nameEl = screen.getByLabelText(/nama mata kuliah/i)
      await user.clear(nameEl)
      await user.type(nameEl, 'Struktur Data')
      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(
          within(regionEl).getByText('Struktur Data berhasil diperbarui'),
        ).toBeVisible(),
      )
    })
  })

  describe('Scope locking', () => {
    it('should pre-fill and disable program combobox and submit locked programId in program scope', async () => {
      vi.mocked(useProgram).mockReturnValue({
        program: programs[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(createCourseAction).mockResolvedValueOnce({
        data: {
          id: 'course-new',
          programId: programs[0].id,
          code: 'IF101',
          name: 'Algoritma',
          credits: 3,
          semester: 1,
          courseType: CourseType.mandatory,
          deliveryType: CourseDeliveryType.theory,
        },
      })

      const { user } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'program', programId: programs[0].id }}
        >
          <CourseForm />
        </DashboardScopeProvider>,
      )

      const programCombobox = screen.getByRole('combobox', {
        name: 'Pilih program studi',
      })
      expect(programCombobox).toBeDisabled()
      expect(programCombobox).toHaveValue(programs[0].name)

      await inputCode(user, 'IF101')
      await inputName(user, 'Algoritma')
      await inputCredits(user, '3')
      await inputSemester(user, '1')
      await selectCourseType(user, 'Wajib')
      await selectDeliveryType(user, 'Teori')
      await clickSubmit(user)

      expect(createCourseAction).toHaveBeenCalledExactlyOnceWith({
        programId: programs[0].id,
        code: 'IF101',
        name: 'Algoritma',
        credits: 3,
        semester: 1,
        courseType: CourseType.mandatory,
        deliveryType: CourseDeliveryType.theory,
      })
    })
  })
})
