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
  createLecturerAction,
  updateLecturerAction,
} from '@/lib/lecturers/lecturers.action'
import type { ActionState } from '@/lib/common/types'
import { useQueryResultEffect } from '@/lib/common/use-query-result'
import { LecturerType, type Lecturer } from '@/lib/lecturers/lecturer.types'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import LecturerForm from './lecturer-form'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import type {
  CreateLecturerRequest,
  UpdateLecturerRequest,
} from '@/lib/lecturers/lecturers.schema'
import { ProgramDegreeLevel, type Program } from '@/lib/programs/program.types'
import { RankType, type Rank } from '@/lib/rank/rank.types'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import { useProgram } from '@/lib/programs/programs.hook'
import { useRank, useRanks } from '@/lib/rank/rank.hook'
import { useFunctionalTitle } from '@/lib/functional-titles/functional-titles.hook'

vi.mock('@/lib/lecturers/lecturers.action', () => ({
  createLecturerAction: vi.fn(),
  updateLecturerAction: vi.fn(),
}))

const programs: Program[] = [
  {
    id: 'program-1',
    name: 'Sistem Informasi',
    facultyId: 'faculty-1',
    degreeLevel: ProgramDegreeLevel.bachelor,
  },
]

const ranks: Rank[] = [
  {
    id: 'rank-asn-1',
    name: 'Penata Muda (III/a)',
    shortName: 'Penda Tk. 1 III/a',
    type: RankType.asn,
  },
  {
    id: 'rank-mil-1',
    name: 'Letnan Satu',
    shortName: 'Lettu',
    type: RankType.military,
  },
]

const functionalTitles: FunctionalTitle[] = [{ id: 'ft-1', name: 'Lektor' }]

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
  useProgram: vi.fn(),
}))

vi.mock('@/lib/rank/rank.hook', () => ({
  useRanks: vi.fn(),
  useRank: vi.fn(),
}))

vi.mock('@/lib/functional-titles/functional-titles.hook', () => ({
  useFunctionalTitles: vi.fn().mockReturnValue({
    functionalTitles: {
      data: [{ id: 'ft-1', name: 'Lektor' }],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useFunctionalTitle: vi.fn(),
}))

describe('LecturerForm', () => {
  beforeEach(() => {
    vi.mocked(useProgram).mockReturnValue({
      program: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useRank).mockReturnValue({
      rank: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useFunctionalTitle).mockReturnValue({
      functionalTitle: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useRanks).mockImplementation((_initial, params) => {
      const filtered = params?.type
        ? ranks.filter((r) => r.type === params.type)
        : ranks
      return {
        ranks: {
          data: filtered,
          pagination: { page: 1, pageSize: 5, total: filtered.length },
        },
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      }
    })
  })

  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /buat dosen/i }))
  }

  async function inputName(user: UserEvent, name: string) {
    const inputEl = screen.getByLabelText(/nama lengkap/i)
    await user.type(inputEl, name)
    return inputEl
  }

  async function inputDisplayName(user: UserEvent, displayName: string) {
    const inputEl = screen.getByLabelText(/nama dengan gelar/i)
    await user.type(inputEl, displayName)
    return inputEl
  }

  async function selectProgram(user: UserEvent, programName: string) {
    await user.click(
      screen.getByRole('combobox', { name: 'Pilih program studi' }),
    )
    await user.click(screen.getByRole('option', { name: programName }))
  }

  async function selectDegree(user: UserEvent, degreeName: string) {
    await user.click(
      screen.getByRole('combobox', { name: /pendidikan terakhir/i }),
    )
    await user.click(screen.getByRole('option', { name: degreeName }))
  }

  async function selectStatus(user: UserEvent, statusName: string) {
    await user.click(
      screen.getByRole('combobox', { name: /status kepegawaian/i }),
    )
    await user.click(screen.getByRole('option', { name: statusName }))
  }

  async function selectRank(user: UserEvent, rankName: string) {
    await user.click(
      screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
    )
    await user.click(screen.getByRole('option', { name: rankName }))
  }

  async function selectFunctionalTitle(user: UserEvent, titleName: string) {
    await user.click(
      screen.getByRole('combobox', { name: 'Pilih jabatan fungsional' }),
    )
    await user.click(screen.getByRole('option', { name: titleName }))
  }

  describe('Render', () => {
    it('should show all initial fields without rank combobox', () => {
      render(<LecturerForm />)

      expect(screen.getByLabelText(/nama lengkap/i)).toBeVisible()
      expect(screen.getByPlaceholderText('Budi Santoso')).toBeVisible()
      expect(screen.getByLabelText(/nama dengan gelar/i)).toBeVisible()
      expect(
        screen.getByPlaceholderText('Dr. Budi Santoso, M.T.'),
      ).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: /pendidikan terakhir/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: /status kepegawaian/i }),
      ).toBeVisible()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      ).toBeVisible()
      expect(screen.getByRole('button', { name: /buat dosen/i })).toBeVisible()
    })

    it('should show rank combobox filtered by asn when ASN is selected', async () => {
      const { user } = render(<LecturerForm />)

      await selectStatus(user, 'ASN')

      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toBeVisible()
      expect(useRanks).toHaveBeenLastCalledWith(undefined, {
        search: undefined,
        type: RankType.asn,
      })
    })

    it('should show rank combobox filtered by military when Militer is selected', async () => {
      const { user } = render(<LecturerForm />)

      await selectStatus(user, 'Militer')

      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toBeVisible()
      expect(useRanks).toHaveBeenLastCalledWith(undefined, {
        search: undefined,
        type: RankType.military,
      })
    })

    it('should hide rank combobox when Kontrak is selected', async () => {
      const { user } = render(<LecturerForm />)

      await selectStatus(user, 'ASN')
      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toBeVisible()

      await selectStatus(user, 'Kontrak')
      expect(
        screen.queryByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).not.toBeInTheDocument()
    })

    it('should disable save button and show spinner when pending', async () => {
      let resolveAction!: (v: ActionState<unknown, Lecturer>) => void
      vi.mocked(createLecturerAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<LecturerForm />)

      await inputName(user, 'Budi Santoso')
      await inputDisplayName(user, 'Dr. Budi Santoso, M.T.')
      await selectProgram(user, programs[0].name)
      await selectDegree(user, 'S3 - Doktor')
      await selectStatus(user, 'Kontrak')
      await clickSubmit(user)

      expect(screen.getByRole('button', { name: /buat dosen/i })).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({
          data: {
            id: 'id',
            name: 'Budi Santoso',
            displayName: 'Dr. Budi Santoso, M.T.',
            type: LecturerType.internal,
            programId: programs[0].id,
            employmentStatus: EmploymentStatus.contract,
            rankId: null,
            functionalTitleId: null,
            academicDegree: AcademicDegree.doctorate,
          },
        })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat dosen/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation errors when submit with invalid form', async () => {
      const { user } = render(<LecturerForm />)

      await clickSubmit(user)

      const errorMessages = screen.getAllByText('Wajib diisi')
      expect(errorMessages.length).toBeGreaterThan(0)
    })

    it('should show error toast when createLecturerAction is failed', async () => {
      vi.mocked(createLecturerAction).mockResolvedValue({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<LecturerForm />)

      await inputName(user, 'Budi Santoso')
      await inputDisplayName(user, 'Dr. Budi Santoso, M.T.')
      await selectProgram(user, programs[0].name)
      await selectDegree(user, 'S3 - Doktor')
      await selectStatus(user, 'Kontrak')
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Error title')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEl).getByText('Error detail')).toBeVisible(),
      )
    })

    it('should show success toast when createLecturerAction is success', async () => {
      vi.mocked(createLecturerAction).mockResolvedValue({
        data: {
          id: 'id',
          name: 'Budi Santoso',
          displayName: 'Dr. Budi Santoso, M.T.',
          type: LecturerType.internal,
          programId: programs[0].id,
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
          functionalTitleId: null,
          academicDegree: AcademicDegree.doctorate,
        },
      })

      const { user } = render(<LecturerForm />)

      await inputName(user, 'Budi Santoso')
      await inputDisplayName(user, 'Dr. Budi Santoso, M.T.')
      await selectProgram(user, programs[0].name)
      await selectDegree(user, 'S3 - Doktor')
      await selectStatus(user, 'Kontrak')
      await clickSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Budi Santoso berhasil dibuat'),
        ).toBeVisible(),
      )
    })
  })

  describe('Interactions', () => {
    it('should call createLecturerAction with full ASN lecturer payload', async () => {
      const { user } = render(<LecturerForm />)

      await inputName(user, 'Budi Santoso')
      await inputDisplayName(user, 'Dr. Budi Santoso, M.T.')
      await selectProgram(user, programs[0].name)
      await selectDegree(user, 'S3 - Doktor')
      await selectStatus(user, 'ASN')
      await selectRank(user, ranks[0].name)
      await selectFunctionalTitle(user, functionalTitles[0].name)
      await clickSubmit(user)

      const expectedArgs: CreateLecturerRequest = {
        name: 'Budi Santoso',
        displayName: 'Dr. Budi Santoso, M.T.',
        type: LecturerType.internal,
        programId: programs[0].id,
        employmentStatus: EmploymentStatus.asn,
        rankId: ranks[0].id,
        functionalTitleId: functionalTitles[0].id,
        academicDegree: AcademicDegree.doctorate,
      }
      expect(createLecturerAction).toHaveBeenCalledExactlyOnceWith(expectedArgs)
    })

    it('should clear rankId and submit null when switching from ASN to Kontrak', async () => {
      const { user } = render(<LecturerForm />)

      await inputName(user, 'Budi Santoso')
      await inputDisplayName(user, 'Dr. Budi Santoso, M.T.')
      await selectProgram(user, programs[0].name)
      await selectDegree(user, 'S2 - Magister')
      await selectStatus(user, 'ASN')
      await selectRank(user, ranks[0].name)
      await selectStatus(user, 'Kontrak')
      await clickSubmit(user)

      const expectedArgs: CreateLecturerRequest = {
        name: 'Budi Santoso',
        displayName: 'Dr. Budi Santoso, M.T.',
        type: LecturerType.internal,
        programId: programs[0].id,
        employmentStatus: EmploymentStatus.contract,
        rankId: null,
        functionalTitleId: null,
        academicDegree: AcademicDegree.master,
      }
      expect(createLecturerAction).toHaveBeenCalledExactlyOnceWith(expectedArgs)
    })

    it('should clear selected rank when switching between ASN and Militer', async () => {
      const { user } = render(<LecturerForm />)

      await selectStatus(user, 'ASN')
      await selectRank(user, ranks[0].name)
      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toHaveValue(ranks[0].name)

      await selectStatus(user, 'Militer')
      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toHaveValue('')
    })
  })

  describe('Update mode', () => {
    const initialData: Lecturer = {
      id: 'lecturer-1',
      name: 'Budi Santoso',
      displayName: 'Dr. Budi Santoso, M.T.',
      type: LecturerType.internal,
      programId: programs[0].id,
      employmentStatus: EmploymentStatus.asn,
      rankId: ranks[0].id,
      functionalTitleId: functionalTitles[0].id,
      academicDegree: AcademicDegree.doctorate,
    }

    async function clickUpdateSubmit(user: UserEvent) {
      await user.click(screen.getByRole('button', { name: /perbarui dosen/i }))
    }

    it('should prefill all fields including comboboxes and selectors', () => {
      vi.mocked(useProgram).mockReturnValue({
        program: programs[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useRank).mockReturnValue({
        rank: ranks[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useFunctionalTitle).mockReturnValue({
        functionalTitle: functionalTitles[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<LecturerForm initialData={initialData} />)

      expect(useProgram).toHaveBeenCalledWith(
        initialData.programId,
        expect.objectContaining({ onResult: expect.any(Function) }),
      )
      expect(useRank).toHaveBeenCalledWith(
        initialData.rankId,
        expect.objectContaining({ onResult: expect.any(Function) }),
      )
      expect(useFunctionalTitle).toHaveBeenCalledWith(
        initialData.functionalTitleId,
        expect.objectContaining({ onResult: expect.any(Function) }),
      )
      expect(screen.getByLabelText(/nama lengkap/i)).toHaveValue(
        initialData.name,
      )
      expect(screen.getByLabelText(/nama dengan gelar/i)).toHaveValue(
        initialData.displayName,
      )
      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toHaveValue(programs[0].name)
      expect(screen.getAllByText('S3 - Doktor').length).toBeGreaterThan(0)
      expect(screen.getAllByText('ASN').length).toBeGreaterThan(0)
      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toHaveValue(ranks[0].name)
      expect(
        screen.getByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      ).toHaveValue(functionalTitles[0].name)
      expect(
        screen.getByRole('button', { name: /perbarui dosen/i }),
      ).toBeVisible()
    })

    it('should disable loading comboboxes with spinners and disable save button', () => {
      vi.mocked(useProgram).mockReturnValue({
        program: null,
        error: null,
        isLoading: true,
        refresh: vi.fn(),
      })
      vi.mocked(useRank).mockReturnValue({
        rank: null,
        error: null,
        isLoading: true,
        refresh: vi.fn(),
      })
      vi.mocked(useFunctionalTitle).mockReturnValue({
        functionalTitle: null,
        error: null,
        isLoading: true,
        refresh: vi.fn(),
      })

      render(<LecturerForm initialData={initialData} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeDisabled()
      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toBeDisabled()
      expect(
        screen.getByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      ).toBeDisabled()
      expect(screen.getAllByRole('status')).toHaveLength(3)
      expect(
        screen.getByRole('button', { name: /perbarui dosen/i }),
      ).toBeDisabled()
    })

    it('should show error toast with retry action when loading reference fails', async () => {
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

      render(<LecturerForm initialData={initialData} />)

      expect(
        screen.getByRole('button', { name: /perbarui dosen/i }),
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
      vi.mocked(useRank).mockReturnValue({
        rank: ranks[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useFunctionalTitle).mockReturnValue({
        functionalTitle: functionalTitles[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      let resolveAction!: (
        v: ActionState<UpdateLecturerRequest, Lecturer>,
      ) => void
      vi.mocked(updateLecturerAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<LecturerForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      expect(
        screen.getByRole('button', { name: /perbarui dosen/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: initialData })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /perbarui dosen/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should send all unchanged fields along with updated name on PUT', async () => {
      vi.mocked(useProgram).mockReturnValue({
        program: programs[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useRank).mockReturnValue({
        rank: ranks[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useFunctionalTitle).mockReturnValue({
        functionalTitle: functionalTitles[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateLecturerAction).mockResolvedValueOnce({
        data: {
          ...initialData,
          name: 'Budi Santoso Updated',
        },
      })

      const { user } = render(<LecturerForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama lengkap/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Budi Santoso Updated')
      await clickUpdateSubmit(user)

      expect(updateLecturerAction).toHaveBeenCalledExactlyOnceWith(
        initialData.id,
        {
          name: 'Budi Santoso Updated',
          displayName: initialData.displayName,
          type: initialData.type,
          programId: initialData.programId,
          employmentStatus: initialData.employmentStatus,
          rankId: initialData.rankId,
          functionalTitleId: initialData.functionalTitleId,
          academicDegree: initialData.academicDegree,
        },
      )
    })

    it('should clear rankId to null when switching from ASN to Kontrak in update mode', async () => {
      vi.mocked(useProgram).mockReturnValue({
        program: programs[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useRank).mockReturnValue({
        rank: ranks[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useFunctionalTitle).mockReturnValue({
        functionalTitle: functionalTitles[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateLecturerAction).mockResolvedValueOnce({
        data: {
          ...initialData,
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
        },
      })

      const { user } = render(<LecturerForm initialData={initialData} />)

      await selectStatus(user, 'Kontrak')
      await clickUpdateSubmit(user)

      expect(updateLecturerAction).toHaveBeenCalledExactlyOnceWith(
        initialData.id,
        {
          name: initialData.name,
          displayName: initialData.displayName,
          type: initialData.type,
          programId: initialData.programId,
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
          functionalTitleId: initialData.functionalTitleId,
          academicDegree: initialData.academicDegree,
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
      vi.mocked(useRank).mockReturnValue({
        rank: ranks[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useFunctionalTitle).mockReturnValue({
        functionalTitle: functionalTitles[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateLecturerAction)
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
            name: 'Budi Santoso Updated',
          },
        })

      const { user } = render(<LecturerForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Not found')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Resource not found')).toBeVisible()

      const inputEl = screen.getByLabelText(/nama lengkap/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Budi Santoso Updated')
      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(
          within(regionEl).getByText(
            'Budi Santoso Updated berhasil diperbarui',
          ),
        ).toBeVisible(),
      )
    })
  })

  describe('Guest mode', () => {
    it('should hide internal-only fields and show guest submit label', () => {
      render(<LecturerForm lecturerType={LecturerType.guest} />)

      expect(screen.getByLabelText(/nama lengkap/i)).toBeVisible()
      expect(screen.getByLabelText(/nama dengan gelar/i)).toBeVisible()
      expect(screen.getByLabelText(/pendidikan terakhir/i)).toBeVisible()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih program studi' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByLabelText(/status kepegawaian/i),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: /buat dosen tamu/i }),
      ).toBeVisible()
    })

    it('should show validation errors when submitting empty guest form', async () => {
      const { user } = render(
        <LecturerForm lecturerType={LecturerType.guest} />,
      )

      await user.click(screen.getByRole('button', { name: /buat dosen tamu/i }))

      expect(screen.getAllByText('Wajib diisi').length).toBeGreaterThanOrEqual(
        3,
      )
    })

    it('should call createLecturerAction with guest type and null internal fields', async () => {
      const { user } = render(
        <LecturerForm lecturerType={LecturerType.guest} />,
      )

      await inputName(user, 'Andi Wijaya')
      await inputDisplayName(user, 'Dr. Andi Wijaya, M.Sc.')
      await selectDegree(user, 'S3 - Doktor')
      await user.click(screen.getByRole('button', { name: /buat dosen tamu/i }))

      const expectedArgs: CreateLecturerRequest = {
        name: 'Andi Wijaya',
        displayName: 'Dr. Andi Wijaya, M.Sc.',
        type: LecturerType.guest,
        programId: null,
        employmentStatus: null,
        rankId: null,
        functionalTitleId: null,
        academicDegree: AcademicDegree.doctorate,
      }
      expect(createLecturerAction).toHaveBeenCalledExactlyOnceWith(expectedArgs)
    })

    it('should update guest lecturer without blocking on prefill hooks', async () => {
      vi.mocked(useProgram).mockReturnValue({
        program: null,
        error: { status: 500, title: 'Err', detail: 'Err' },
        isLoading: true,
        refresh: vi.fn(),
      })
      const guestInitialData: Lecturer = {
        id: 'guest-1',
        name: 'Andi Wijaya',
        displayName: 'Dr. Andi Wijaya, M.Sc.',
        type: LecturerType.guest,
        programId: null,
        employmentStatus: null,
        rankId: null,
        functionalTitleId: null,
        academicDegree: AcademicDegree.doctorate,
      }
      vi.mocked(updateLecturerAction).mockResolvedValueOnce({
        data: {
          ...guestInitialData,
          name: 'Andi Wijaya Updated',
        },
      })

      const { user } = render(<LecturerForm initialData={guestInitialData} />)

      const submitBtn = screen.getByRole('button', {
        name: /perbarui dosen tamu/i,
      })
      expect(submitBtn).not.toBeDisabled()

      const nameEl = screen.getByLabelText(/nama lengkap/i)
      await user.clear(nameEl)
      await user.type(nameEl, 'Andi Wijaya Updated')
      await user.click(submitBtn)

      expect(updateLecturerAction).toHaveBeenCalledExactlyOnceWith(
        guestInitialData.id,
        {
          name: 'Andi Wijaya Updated',
          displayName: guestInitialData.displayName,
          type: LecturerType.guest,
          programId: null,
          employmentStatus: null,
          rankId: null,
          functionalTitleId: null,
          academicDegree: guestInitialData.academicDegree,
        },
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
      vi.mocked(createLecturerAction).mockResolvedValueOnce({
        data: {
          id: 'lec-new',
          name: 'Budi Santoso',
          displayName: 'Dr. Budi Santoso, M.T.',
          type: LecturerType.internal,
          programId: programs[0].id,
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
          functionalTitleId: null,
          academicDegree: AcademicDegree.doctorate,
        },
      })

      const { user } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'program', programId: programs[0].id }}
        >
          <LecturerForm />
        </DashboardScopeProvider>,
      )

      const programCombobox = screen.getByRole('combobox', {
        name: 'Pilih program studi',
      })
      expect(programCombobox).toBeDisabled()
      expect(programCombobox).toHaveValue(programs[0].name)

      await inputName(user, 'Budi Santoso')
      await inputDisplayName(user, 'Dr. Budi Santoso, M.T.')
      await selectDegree(user, 'S3 - Doktor')
      await selectStatus(user, 'Kontrak')
      await clickSubmit(user)

      expect(createLecturerAction).toHaveBeenCalledExactlyOnceWith({
        name: 'Budi Santoso',
        displayName: 'Dr. Budi Santoso, M.T.',
        type: LecturerType.internal,
        programId: programs[0].id,
        employmentStatus: EmploymentStatus.contract,
        rankId: null,
        functionalTitleId: null,
        academicDegree: AcademicDegree.doctorate,
      })
    })
  })
})
