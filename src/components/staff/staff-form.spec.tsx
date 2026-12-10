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
import { createStaffAction, updateStaffAction } from '@/lib/staff/staff.action'
import type { ActionState } from '@/lib/common/types'
import { useQueryResultEffect } from '@/lib/common/use-query-result'
import type { Staff } from '@/lib/staff/staff.types'
import type {
  CreateStaffRequest,
  UpdateStaffRequest,
} from '@/lib/staff/staff.schema'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import type { Faculty } from '@/lib/faculties/faculty.types'
import { ProgramDegreeLevel, type Program } from '@/lib/programs/program.types'
import { RankType, type Rank } from '@/lib/rank/rank.types'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import { useFaculty } from '@/lib/faculties/faculties.hook'
import { useProgram } from '@/lib/programs/programs.hook'
import { useRank, useRanks } from '@/lib/rank/rank.hook'
import { useFunctionalTitle } from '@/lib/functional-titles/functional-titles.hook'
import StaffForm from './staff-form'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'

vi.mock('@/lib/staff/staff.action', () => ({
  createStaffAction: vi.fn(),
  updateStaffAction: vi.fn(),
}))

const faculties: Faculty[] = [{ id: 'faculty-1', name: 'Fakultas Teknik' }]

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

const functionalTitles: FunctionalTitle[] = [
  { id: 'ft-1', name: 'Pranata Komputer' },
]

vi.mock('@/lib/faculties/faculties.hook', () => ({
  useFaculties: vi.fn().mockReturnValue({
    faculties: {
      data: [
        {
          id: 'faculty-1',
          name: 'Fakultas Teknik',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useFaculty: vi.fn(),
}))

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
      data: [{ id: 'ft-1', name: 'Pranata Komputer' }],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useFunctionalTitle: vi.fn(),
}))

describe('StaffForm', () => {
  beforeEach(() => {
    vi.mocked(useFaculty).mockReturnValue({
      faculty: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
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
    await user.click(
      screen.getByRole('button', { name: /buat tenaga kependidikan/i }),
    )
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

  async function selectUnitScope(
    user: UserEvent,
    unitLabel: 'Universitas' | 'Fakultas' | 'Program Studi',
  ) {
    await user.click(screen.getByRole('combobox', { name: /unit kerja/i }))
    await user.click(screen.getByRole('option', { name: unitLabel }))
  }

  async function selectFaculty(user: UserEvent, facultyName: string) {
    await user.click(screen.getByRole('combobox', { name: 'Pilih fakultas' }))
    await user.click(screen.getByRole('option', { name: facultyName }))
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
    it('should show initial fields defaulting to Universitas without faculty, program, or rank combobox', () => {
      render(<StaffForm />)

      expect(screen.getByLabelText(/nama lengkap/i)).toBeVisible()
      expect(screen.getByPlaceholderText('Siti Rahayu')).toBeVisible()
      expect(screen.getByLabelText(/nama dengan gelar/i)).toBeVisible()
      expect(screen.getByPlaceholderText('Siti Rahayu, S.Kom.')).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: /unit kerja/i }),
      ).toHaveTextContent('Universitas')
      expect(
        screen.queryByRole('combobox', { name: 'Pilih fakultas' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih program studi' }),
      ).not.toBeInTheDocument()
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
      expect(
        screen.getByRole('button', { name: /buat tenaga kependidikan/i }),
      ).toBeVisible()
    })

    it('should show faculty combobox when Fakultas unit is selected and program combobox when Program Studi unit is selected', async () => {
      const { user } = render(<StaffForm />)

      await selectUnitScope(user, 'Fakultas')
      expect(
        screen.getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toBeVisible()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih program studi' }),
      ).not.toBeInTheDocument()

      await selectUnitScope(user, 'Program Studi')
      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeVisible()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih fakultas' }),
      ).not.toBeInTheDocument()

      await selectUnitScope(user, 'Universitas')
      expect(
        screen.queryByRole('combobox', { name: 'Pilih fakultas' }),
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih program studi' }),
      ).not.toBeInTheDocument()
    })

    it('should show rank combobox filtered by asn or military and hide when Kontrak is selected', async () => {
      const { user } = render(<StaffForm />)

      await selectStatus(user, 'ASN')
      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toBeVisible()
      expect(useRanks).toHaveBeenLastCalledWith(undefined, {
        search: undefined,
        type: RankType.asn,
      })

      await selectStatus(user, 'Militer')
      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toBeVisible()
      expect(useRanks).toHaveBeenLastCalledWith(undefined, {
        search: undefined,
        type: RankType.military,
      })

      await selectStatus(user, 'Kontrak')
      expect(
        screen.queryByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).not.toBeInTheDocument()
    })

    it('should disable save button and show spinner when pending', async () => {
      let resolveAction!: (v: ActionState<CreateStaffRequest, Staff>) => void
      vi.mocked(createStaffAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<StaffForm />)

      await inputName(user, 'Siti Rahayu')
      await inputDisplayName(user, 'Siti Rahayu, S.Kom.')
      await selectDegree(user, 'S1 - Sarjana')
      await selectStatus(user, 'Kontrak')
      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat tenaga kependidikan/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: undefined })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat tenaga kependidikan/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation errors when submitted empty and when unit/rank required fields are missing', async () => {
      const { user } = render(<StaffForm />)

      await clickSubmit(user)
      expect(await screen.findAllByText('Wajib diisi')).toHaveLength(4)
      expect(createStaffAction).not.toHaveBeenCalled()

      await inputName(user, 'Siti Rahayu')
      await inputDisplayName(user, 'Siti Rahayu, S.Kom.')
      await selectUnitScope(user, 'Fakultas')
      await selectDegree(user, 'S1 - Sarjana')
      await selectStatus(user, 'ASN')
      await clickSubmit(user)

      expect(await screen.findAllByText('Wajib diisi')).toHaveLength(2)
      expect(createStaffAction).not.toHaveBeenCalled()

      await selectUnitScope(user, 'Program Studi')
      await clickSubmit(user)
      expect(await screen.findAllByText('Wajib diisi')).toHaveLength(2)
      expect(createStaffAction).not.toHaveBeenCalled()
    })

    it('should show error toast when createStaffAction fails', async () => {
      vi.mocked(createStaffAction).mockResolvedValue({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<StaffForm />)

      await inputName(user, 'Siti Rahayu')
      await inputDisplayName(user, 'Siti Rahayu, S.Kom.')
      await selectDegree(user, 'S1 - Sarjana')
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

    it('should show success toast when createStaffAction succeeds', async () => {
      vi.mocked(createStaffAction).mockResolvedValue({
        data: {
          id: 'staff-1',
          name: 'Siti Rahayu',
          displayName: 'Siti Rahayu, S.Kom.',
          facultyId: null,
          programId: null,
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
          functionalTitleId: null,
          academicDegree: AcademicDegree.bachelor,
        },
      })

      const { user } = render(<StaffForm />)

      await inputName(user, 'Siti Rahayu')
      await inputDisplayName(user, 'Siti Rahayu, S.Kom.')
      await selectDegree(user, 'S1 - Sarjana')
      await selectStatus(user, 'Kontrak')
      await clickSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Siti Rahayu berhasil dibuat'),
        ).toBeVisible(),
      )
    })
  })

  describe('Interactions', () => {
    it('should call createStaffAction for university staff with ASN rank and functional title', async () => {
      vi.mocked(createStaffAction).mockResolvedValueOnce({
        data: {
          id: 'staff-1',
          name: 'Siti Rahayu',
          displayName: 'Siti Rahayu, S.Kom.',
          facultyId: null,
          programId: null,
          employmentStatus: EmploymentStatus.asn,
          rankId: 'rank-asn-1',
          functionalTitleId: 'ft-1',
          academicDegree: AcademicDegree.bachelor,
        },
      })

      const { user } = render(<StaffForm />)

      await inputName(user, 'Siti Rahayu')
      await inputDisplayName(user, 'Siti Rahayu, S.Kom.')
      await selectDegree(user, 'S1 - Sarjana')
      await selectStatus(user, 'ASN')
      await selectRank(user, 'Penata Muda (III/a)')
      await selectFunctionalTitle(user, 'Pranata Komputer')
      await clickSubmit(user)

      const expectedArgs: CreateStaffRequest = {
        name: 'Siti Rahayu',
        displayName: 'Siti Rahayu, S.Kom.',
        facultyId: null,
        programId: null,
        employmentStatus: EmploymentStatus.asn,
        rankId: 'rank-asn-1',
        functionalTitleId: 'ft-1',
        academicDegree: AcademicDegree.bachelor,
      }
      await waitFor(() =>
        expect(createStaffAction).toHaveBeenCalledExactlyOnceWith(expectedArgs),
      )
    })

    it('should call createStaffAction for faculty staff and clear facultyId when switching to program staff', async () => {
      vi.mocked(createStaffAction).mockResolvedValue({
        data: {
          id: 'staff-1',
          name: 'Siti Rahayu',
          displayName: 'Siti Rahayu, S.Kom.',
          facultyId: null,
          programId: 'program-1',
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
          functionalTitleId: null,
          academicDegree: AcademicDegree.master,
        },
      })

      const { user } = render(<StaffForm />)

      await inputName(user, 'Siti Rahayu')
      await inputDisplayName(user, 'Siti Rahayu, M.Kom.')
      await selectUnitScope(user, 'Fakultas')
      await selectFaculty(user, 'Fakultas Teknik')
      await selectDegree(user, 'S2 - Magister')
      await selectStatus(user, 'ASN')
      await selectRank(user, 'Penata Muda (III/a)')
      await selectStatus(user, 'Kontrak')
      await clickSubmit(user)

      await waitFor(() =>
        expect(createStaffAction).toHaveBeenCalledWith({
          name: 'Siti Rahayu',
          displayName: 'Siti Rahayu, M.Kom.',
          facultyId: 'faculty-1',
          programId: null,
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
          functionalTitleId: null,
          academicDegree: AcademicDegree.master,
        }),
      )

      await selectUnitScope(user, 'Program Studi')
      await selectProgram(user, 'Sistem Informasi')
      await clickSubmit(user)

      await waitFor(() =>
        expect(createStaffAction).toHaveBeenLastCalledWith({
          name: 'Siti Rahayu',
          displayName: 'Siti Rahayu, M.Kom.',
          facultyId: null,
          programId: 'program-1',
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
          functionalTitleId: null,
          academicDegree: AcademicDegree.master,
        }),
      )
    })
  })

  describe('Update mode', () => {
    const initialData: Staff = {
      id: 'staff-1',
      name: 'Siti Rahayu',
      displayName: 'Siti Rahayu, S.Kom.',
      facultyId: faculties[0]!.id,
      programId: null,
      employmentStatus: EmploymentStatus.asn,
      rankId: ranks[0]!.id,
      functionalTitleId: functionalTitles[0]!.id,
      academicDegree: AcademicDegree.bachelor,
    }

    async function clickUpdateSubmit(user: UserEvent) {
      await user.click(
        screen.getByRole('button', { name: /perbarui tenaga kependidikan/i }),
      )
    }

    function mockPrefillLoaded() {
      vi.mocked(useFaculty).mockReturnValue({
        faculty: faculties[0]!,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useRank).mockReturnValue({
        rank: ranks[0]!,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useFunctionalTitle).mockReturnValue({
        functionalTitle: functionalTitles[0]!,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
    }

    it('should prefill fields and comboboxes and show update button', () => {
      mockPrefillLoaded()

      render(<StaffForm initialData={initialData} />)

      expect(screen.getByLabelText(/nama lengkap/i)).toHaveValue(
        initialData.name,
      )
      expect(screen.getByLabelText(/nama dengan gelar/i)).toHaveValue(
        initialData.displayName,
      )
      expect(
        screen.getByRole('combobox', { name: /unit kerja/i }),
      ).toHaveTextContent('Fakultas')
      expect(
        screen.getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toHaveValue(faculties[0]!.name)
      expect(
        screen.getByRole('combobox', { name: /pendidikan terakhir/i }),
      ).toHaveTextContent('S1 - Sarjana')
      expect(
        screen.getByRole('combobox', { name: /status kepegawaian/i }),
      ).toHaveTextContent('ASN')
      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toHaveValue(ranks[0]!.name)
      expect(
        screen.getByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      ).toHaveValue(functionalTitles[0]!.name)
      expect(
        screen.getByRole('button', { name: /perbarui tenaga kependidikan/i }),
      ).toBeVisible()
    })

    it('should disable submit button while initial prefill is loading', () => {
      vi.mocked(useFaculty).mockReturnValue({
        faculty: null,
        error: null,
        isLoading: true,
        refresh: vi.fn(),
      })

      render(<StaffForm initialData={initialData} />)

      expect(
        screen.getByRole('button', { name: /perbarui tenaga kependidikan/i }),
      ).toBeDisabled()
    })

    it('should show error toast with retry and disable submit button when prefill fails', async () => {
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

      render(<StaffForm initialData={initialData} />)

      expect(
        screen.getByRole('button', { name: /perbarui tenaga kependidikan/i }),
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
      mockPrefillLoaded()
      let resolveAction!: (v: ActionState<UpdateStaffRequest, Staff>) => void
      vi.mocked(updateStaffAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<StaffForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      expect(
        screen.getByRole('button', { name: /perbarui tenaga kependidikan/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: initialData })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /perbarui tenaga kependidikan/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation error when name is cleared and submitted', async () => {
      mockPrefillLoaded()

      const { user } = render(<StaffForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama lengkap/i)
      await user.clear(inputEl)
      await clickUpdateSubmit(user)

      expect(await screen.findByText('Wajib diisi')).toBeVisible()
      expect(updateStaffAction).not.toHaveBeenCalled()
    })

    it('should send unchanged fields along with updated fields on PUT', async () => {
      mockPrefillLoaded()
      vi.mocked(updateStaffAction).mockResolvedValueOnce({
        data: {
          ...initialData,
          name: 'Siti Rahayu Revisi',
        },
      })

      const { user } = render(<StaffForm initialData={initialData} />)

      const nameInputEl = screen.getByLabelText(/nama lengkap/i)
      await user.clear(nameInputEl)
      await user.type(nameInputEl, 'Siti Rahayu Revisi')
      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(updateStaffAction).toHaveBeenCalledExactlyOnceWith(
          initialData.id,
          {
            name: 'Siti Rahayu Revisi',
            displayName: initialData.displayName,
            facultyId: initialData.facultyId,
            programId: initialData.programId,
            employmentStatus: initialData.employmentStatus,
            rankId: initialData.rankId,
            functionalTitleId: initialData.functionalTitleId,
            academicDegree: initialData.academicDegree,
          },
        ),
      )
    })

    it('should show success toast and error toast on update', async () => {
      mockPrefillLoaded()
      vi.mocked(updateStaffAction)
        .mockResolvedValueOnce({
          error: {
            status: 500,
            title: 'Update error',
            detail: 'Update error detail',
          },
        })
        .mockResolvedValueOnce({
          data: {
            ...initialData,
            name: 'Siti Rahayu Revisi',
          },
        })

      const { user } = render(<StaffForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Update error')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEl).getByText('Update error detail')).toBeVisible(),
      )

      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(
          within(regionEl).getByText('Siti Rahayu Revisi berhasil diperbarui'),
        ).toBeVisible(),
      )
    })

    it('should allow switching unit scope from faculty to program in update mode', async () => {
      mockPrefillLoaded()
      vi.mocked(updateStaffAction).mockResolvedValueOnce({
        data: {
          ...initialData,
          facultyId: null,
          programId: programs[0]!.id,
        },
      })

      const { user } = render(<StaffForm initialData={initialData} />)

      await selectUnitScope(user, 'Program Studi')
      await selectProgram(user, programs[0]!.name)
      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(updateStaffAction).toHaveBeenCalledExactlyOnceWith(
          initialData.id,
          {
            name: initialData.name,
            displayName: initialData.displayName,
            facultyId: null,
            programId: programs[0]!.id,
            employmentStatus: initialData.employmentStatus,
            rankId: initialData.rankId,
            functionalTitleId: initialData.functionalTitleId,
            academicDegree: initialData.academicDegree,
          },
        ),
      )
    })
  })

  describe('Scope locking', () => {
    it('should lock unit options to faculty/program and pre-fill disabled faculty in faculty scope', async () => {
      vi.mocked(useFaculty).mockReturnValue({
        faculty: faculties[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(createStaffAction).mockResolvedValueOnce({
        data: {
          id: 'staff-new',
          name: 'Siti Rahayu',
          displayName: 'Siti Rahayu, S.Kom.',
          facultyId: faculties[0].id,
          programId: null,
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
          functionalTitleId: null,
          academicDegree: AcademicDegree.bachelor,
        },
      })

      const { user } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'faculty', facultyId: faculties[0].id }}
        >
          <StaffForm />
        </DashboardScopeProvider>,
      )

      const unitTrigger = screen.getByRole('combobox', { name: /unit kerja/i })
      expect(unitTrigger).not.toBeDisabled()
      expect(unitTrigger).toHaveTextContent('Fakultas')

      const facultyCombobox = screen.getByRole('combobox', {
        name: 'Pilih fakultas',
      })
      expect(facultyCombobox).toBeDisabled()
      expect(facultyCombobox).toHaveValue(faculties[0].name)

      await user.click(unitTrigger)
      expect(
        screen.queryByRole('option', { name: 'Universitas' }),
      ).not.toBeInTheDocument()
      await user.click(screen.getByRole('option', { name: 'Program Studi' }))

      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).not.toBeDisabled()

      await selectUnitScope(user, 'Fakultas')
      expect(
        screen.getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toHaveValue(faculties[0].name)

      await inputName(user, 'Siti Rahayu')
      await inputDisplayName(user, 'Siti Rahayu, S.Kom.')
      await selectDegree(user, 'S1 - Sarjana')
      await selectStatus(user, 'Kontrak')
      await clickSubmit(user)

      expect(createStaffAction).toHaveBeenCalledExactlyOnceWith({
        name: 'Siti Rahayu',
        displayName: 'Siti Rahayu, S.Kom.',
        facultyId: faculties[0].id,
        programId: null,
        employmentStatus: EmploymentStatus.contract,
        rankId: null,
        functionalTitleId: null,
        academicDegree: AcademicDegree.bachelor,
      })
    })

    it('should lock unit selector and program combobox in program scope', async () => {
      vi.mocked(useProgram).mockReturnValue({
        program: programs[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(createStaffAction).mockResolvedValueOnce({
        data: {
          id: 'staff-new',
          name: 'Siti Rahayu',
          displayName: 'Siti Rahayu, S.Kom.',
          facultyId: null,
          programId: programs[0].id,
          employmentStatus: EmploymentStatus.contract,
          rankId: null,
          functionalTitleId: null,
          academicDegree: AcademicDegree.bachelor,
        },
      })

      const { user } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'program', programId: programs[0].id }}
        >
          <StaffForm />
        </DashboardScopeProvider>,
      )

      const unitTrigger = screen.getByRole('combobox', { name: /unit kerja/i })
      expect(unitTrigger).toBeDisabled()
      expect(unitTrigger).toHaveTextContent('Program Studi')

      const programCombobox = screen.getByRole('combobox', {
        name: 'Pilih program studi',
      })
      expect(programCombobox).toBeDisabled()
      expect(programCombobox).toHaveValue(programs[0].name)

      await inputName(user, 'Siti Rahayu')
      await inputDisplayName(user, 'Siti Rahayu, S.Kom.')
      await selectDegree(user, 'S1 - Sarjana')
      await selectStatus(user, 'Kontrak')
      await clickSubmit(user)

      expect(createStaffAction).toHaveBeenCalledExactlyOnceWith({
        name: 'Siti Rahayu',
        displayName: 'Siti Rahayu, S.Kom.',
        facultyId: null,
        programId: programs[0].id,
        employmentStatus: EmploymentStatus.contract,
        rankId: null,
        functionalTitleId: null,
        academicDegree: AcademicDegree.bachelor,
      })
    })
  })
})
