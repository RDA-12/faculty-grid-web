import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import { createStaffAction } from '@/lib/staff/staff.action'
import type { ActionState } from '@/lib/common/types'
import type { Staff } from '@/lib/staff/staff.types'
import type { CreateStaffRequest } from '@/lib/staff/staff.schema'
import { AcademicDegree, EmploymentStatus } from '@/lib/utils'
import { RankType, type Rank } from '@/lib/rank/rank.types'
import { useRanks } from '@/lib/rank/rank.hook'
import StaffForm from './staff-form'

vi.mock('@/lib/staff/staff.action', () => ({
  createStaffAction: vi.fn(),
}))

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
}))

vi.mock('@/lib/rank/rank.hook', () => ({
  useRanks: vi.fn(),
}))

vi.mock('@/lib/functional-titles/functional-titles.hook', () => ({
  useFunctionalTitles: vi.fn().mockReturnValue({
    functionalTitles: {
      data: [{ id: 'ft-1', name: 'Pranata Komputer' }],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
}))

describe('StaffForm', () => {
  beforeEach(() => {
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
})
