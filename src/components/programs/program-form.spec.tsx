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
  createProgramAction,
  updateProgramAction,
} from '@/lib/programs/programs.action'
import type { ActionState } from '@/lib/common/types'
import { useQueryResultEffect } from '@/lib/common/use-query-result'
import { Program, ProgramDegreeLevel } from '@/lib/programs/program.types'
import ProgramForm from './program-form'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import type {
  CreateProgramRequest,
  UpdateProgramRequest,
} from '@/lib/programs/programs.schema'
import type { Faculty } from '@/lib/faculties/faculty.types'
import { useFaculty } from '@/lib/faculties/faculties.hook'

vi.mock('@/lib/programs/programs.action', () => ({
  createProgramAction: vi.fn(),
  updateProgramAction: vi.fn(),
}))

const faculties: Faculty[] = [
  { id: 'faculty-1', name: 'Fakultas Ilmu Komputer' },
  { id: 'faculty-2', name: 'Fakultas Teknik' },
]

vi.mock('@/lib/faculties/faculties.hook', () => ({
  useFaculties: vi.fn().mockReturnValue({
    faculties: {
      data: [
        { id: 'faculty-1', name: 'Fakultas Ilmu Komputer' },
        { id: 'faculty-2', name: 'Fakultas Teknik' },
      ],
      pagination: { page: 1, pageSize: 5, total: 2 },
    },
  }),
  useFaculty: vi.fn().mockReturnValue({
    faculty: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('ProgramForm', () => {
  beforeEach(() => {
    vi.mocked(useFaculty).mockReturnValue({
      faculty: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
  })

  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /buat program/i }))
  }

  async function inputName(user: UserEvent, name: string) {
    const inputEl = screen.getByLabelText(/nama program studi/i)
    await user.type(inputEl, name)
    return inputEl
  }

  async function selectFaculty(user: UserEvent, facultyName: string) {
    const comboboxEl = screen.getByRole('combobox', { name: 'Pilih fakultas' })
    await user.click(comboboxEl)
    await user.click(screen.getByRole('option', { name: facultyName }))
  }

  async function selectDegree(user: UserEvent, degreeName: string) {
    const triggerEl = screen.getByRole('combobox', {
      name: '',
    })
    await user.click(triggerEl)
    await user.click(screen.getByRole('option', { name: degreeName }))
  }

  describe('Render', () => {
    it('should show faculty combobox', () => {
      render(<ProgramForm />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toBeVisible()
    })

    it('should show degree level selector', () => {
      render(<ProgramForm />)

      expect(screen.getByText('Pilih tingkat pendidikan')).toBeVisible()
    })

    it('should show name field', () => {
      render(<ProgramForm />)

      expect(screen.getByLabelText(/nama program studi/i)).toBeVisible()
      expect(screen.getByPlaceholderText(/sistem informasi/i)).toBeVisible()
    })

    it('should show save button', () => {
      render(<ProgramForm />)

      expect(
        screen.getByRole('button', { name: /buat program/i }),
      ).toBeVisible()
    })

    it('should disable save button and show spinner when pending', async () => {
      let resolveAction!: (v: ActionState<unknown, Program>) => void
      vi.mocked(createProgramAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<ProgramForm />)

      await selectFaculty(user, faculties[0].name)
      await selectDegree(user, 'S1 - Sarjana')
      await inputName(user, 'Sistem Informasi')
      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat program/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({
          data: {
            id: 'id',
            name: 'Sistem Informasi',
            degreeLevel: ProgramDegreeLevel.bachelor,
            facultyId: 'faculty-1',
          },
        })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat program/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show error when submit with invalid form', async () => {
      vi.mocked(createProgramAction).mockResolvedValue({
        errors: {
          name: 'Wajib diisi',
          facultyId: 'Wajib diisi',
          degreeLevel: 'Wajib diisi',
        },
      })

      const { user } = render(<ProgramForm />)

      await clickSubmit(user)

      const errorMessages = screen.getAllByText('Wajib diisi')
      expect(errorMessages.length).toBeGreaterThan(0)
    })

    it('should show error toast when createProgramAction is failed', async () => {
      vi.mocked(createProgramAction).mockResolvedValue({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<ProgramForm />)

      await selectFaculty(user, faculties[0].name)
      await selectDegree(user, 'S1 - Sarjana')
      await inputName(user, 'Sistem Informasi')
      await clickSubmit(user)

      const regionEL = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEL).getByText('Error title')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEL).getByText('Error detail')).toBeVisible(),
      )
    })

    it('should show success toast when createProgramAction is success', async () => {
      vi.mocked(createProgramAction).mockResolvedValue({
        data: {
          id: 'id',
          name: 'Sistem Informasi',
          degreeLevel: ProgramDegreeLevel.bachelor,
          facultyId: 'faculty-1',
        },
      })

      const { user } = render(<ProgramForm />)

      await selectFaculty(user, faculties[0].name)
      await selectDegree(user, 'S1 - Sarjana')
      await inputName(user, 'Sistem Informasi')
      await clickSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Sistem Informasi berhasil dibuat'),
        ).toBeVisible(),
      )
    })
  })

  describe('Interactions', () => {
    it('allows inputting name', async () => {
      const { user } = render(<ProgramForm />)

      const nameInputEl = await inputName(user, 'Teknik Informatika')

      expect(nameInputEl).toHaveValue('Teknik Informatika')
    })

    it('allows selecting faculty', async () => {
      const { user } = render(<ProgramForm />)

      await selectFaculty(user, faculties[0].name)

      const comboboxEl = screen.getByRole('combobox', {
        name: 'Pilih fakultas',
      })
      expect(comboboxEl).toHaveValue(faculties[0].name)
    })

    it('allows selecting degree level', async () => {
      const { user } = render(<ProgramForm />)

      await selectDegree(user, 'S2 - Magister')

      const values = screen.getAllByText('S2 - Magister')
      expect(values.length).toBeGreaterThan(0)
    })

    it('should call createProgramAction with correct data', async () => {
      const { user } = render(<ProgramForm />)

      await selectFaculty(user, faculties[0].name)
      await selectDegree(user, 'S1 - Sarjana')
      await inputName(user, 'Sistem Informasi')
      await clickSubmit(user)

      const expectedArgs: CreateProgramRequest = {
        name: 'Sistem Informasi',
        facultyId: 'faculty-1',
        degreeLevel: ProgramDegreeLevel.bachelor,
      }
      expect(createProgramAction).toHaveBeenCalledExactlyOnceWith(expectedArgs)
    })
  })

  describe('Update mode', () => {
    const initialData: Program = {
      id: 'program-1',
      name: 'Sistem Informasi',
      degreeLevel: ProgramDegreeLevel.bachelor,
      facultyId: 'faculty-1',
    }

    async function clickUpdateSubmit(user: UserEvent) {
      await user.click(
        screen.getByRole('button', { name: /perbarui program/i }),
      )
    }

    it('should prefill faculty, degree level, and name fields', () => {
      vi.mocked(useFaculty).mockReturnValue({
        faculty: faculties[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<ProgramForm initialData={initialData} />)

      expect(useFaculty).toHaveBeenCalledWith(
        initialData.facultyId,
        expect.objectContaining({ onResult: expect.any(Function) }),
      )
      expect(
        screen.getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toHaveValue(faculties[0].name)
      expect(screen.getAllByText('S1 - Sarjana').length).toBeGreaterThan(0)
      expect(screen.getByLabelText(/nama program studi/i)).toHaveValue(
        initialData.name,
      )
      expect(
        screen.getByRole('button', { name: /perbarui program/i }),
      ).toBeVisible()
    })

    it('should disable combobox with spinner and disable save button while loading faculty', () => {
      vi.mocked(useFaculty).mockReturnValue({
        faculty: null,
        error: null,
        isLoading: true,
        refresh: vi.fn(),
      })

      render(<ProgramForm initialData={initialData} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
      expect(
        screen.getByRole('button', { name: /perbarui program/i }),
      ).toBeDisabled()
    })

    it('should show error toast with retry action when loading faculty fails', async () => {
      const refreshMock = vi.fn()
      const facultyErrorResult: ActionState<null, Faculty> = {
        error: {
          status: 500,
          title: 'Internal error',
          detail: 'Failed to load faculty',
        },
      }
      vi.mocked(useFaculty).mockImplementation((_id, options) => {
        useQueryResultEffect(
          facultyErrorResult,
          false,
          refreshMock,
          options?.onResult,
        )
        return {
          faculty: null,
          error: facultyErrorResult.error!,
          isLoading: false,
          refresh: refreshMock,
        }
      })

      render(<ProgramForm initialData={initialData} />)

      expect(
        screen.getByRole('button', { name: /perbarui program/i }),
      ).toBeDisabled()

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Internal error')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Failed to load faculty')).toBeVisible()

      fireEvent.click(
        within(regionEl).getByRole('button', { name: /coba lagi/i }),
      )
      expect(refreshMock).toHaveBeenCalledOnce()
    })

    it('should disable save button and show spinner when update is pending', async () => {
      vi.mocked(useFaculty).mockReturnValue({
        faculty: faculties[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      let resolveAction!: (
        v: ActionState<UpdateProgramRequest, Program>,
      ) => void
      vi.mocked(updateProgramAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<ProgramForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      expect(
        screen.getByRole('button', { name: /perbarui program/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: initialData })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /perbarui program/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should send unchanged fields along with updated name on PUT', async () => {
      vi.mocked(useFaculty).mockReturnValue({
        faculty: faculties[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateProgramAction).mockResolvedValueOnce({
        data: {
          ...initialData,
          name: 'Teknik Informatika',
        },
      })

      const { user } = render(<ProgramForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama program studi/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Teknik Informatika')
      await clickUpdateSubmit(user)

      expect(updateProgramAction).toHaveBeenCalledExactlyOnceWith(
        initialData.id,
        {
          name: 'Teknik Informatika',
          facultyId: initialData.facultyId,
          degreeLevel: initialData.degreeLevel,
        },
      )
    })

    it('should show error and success toasts on update', async () => {
      vi.mocked(useFaculty).mockReturnValue({
        faculty: faculties[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateProgramAction)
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
            name: 'Teknik Informatika',
          },
        })

      const { user } = render(<ProgramForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Not found')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Resource not found')).toBeVisible()

      const inputEl = screen.getByLabelText(/nama program studi/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Teknik Informatika')
      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(
          within(regionEl).getByText('Teknik Informatika berhasil diperbarui'),
        ).toBeVisible(),
      )
    })
  })

  describe('Scope locking', () => {
    it('should pre-fill and disable faculty combobox and submit locked facultyId in faculty scope', async () => {
      vi.mocked(useFaculty).mockReturnValue({
        faculty: faculties[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(createProgramAction).mockResolvedValueOnce({
        data: {
          id: 'prog-new',
          name: 'Sistem Informasi',
          facultyId: faculties[0].id,
          degreeLevel: ProgramDegreeLevel.bachelor,
        },
      })

      const { user } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'faculty', facultyId: faculties[0].id }}
        >
          <ProgramForm />
        </DashboardScopeProvider>,
      )

      const facultyCombobox = screen.getByRole('combobox', {
        name: 'Pilih fakultas',
      })
      expect(facultyCombobox).toBeDisabled()
      expect(facultyCombobox).toHaveValue(faculties[0].name)

      await selectDegree(user, 'S1 - Sarjana')
      await inputName(user, 'Sistem Informasi')
      await clickSubmit(user)

      expect(createProgramAction).toHaveBeenCalledExactlyOnceWith({
        name: 'Sistem Informasi',
        facultyId: faculties[0].id,
        degreeLevel: ProgramDegreeLevel.bachelor,
      })
    })
  })
})
