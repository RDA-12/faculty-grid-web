import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import { createLecturerAction } from '@/lib/lecturers/lecturers.action'
import type { ActionState } from '@/lib/common/types'
import {
  AcademicDegree,
  EmploymentStatus,
  type Lecturer,
} from '@/lib/lecturers/lecturer.types'
import LecturerForm from './lecturer-form'
import type { CreateLecturerRequest } from '@/lib/lecturers/lecturers.schema'
import { ProgramDegreeLevel, type Program } from '@/lib/programs/program.types'
import { RankType, type Rank } from '@/lib/rank/rank.types'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import { useRanks } from '@/lib/rank/rank.hook'

vi.mock('@/lib/lecturers/lecturers.action', () => ({
  createLecturerAction: vi.fn(),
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
  { id: 'rank-asn-1', name: 'Penata Muda (III/a)', type: RankType.asn },
  { id: 'rank-mil-1', name: 'Letnan Satu', type: RankType.military },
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
}))

vi.mock('@/lib/rank/rank.hook', () => ({
  useRanks: vi.fn(),
}))

vi.mock('@/lib/functional-titles/functional-titles.hook', () => ({
  useFunctionalTitles: vi.fn().mockReturnValue({
    functionalTitles: {
      data: [{ id: 'ft-1', name: 'Lektor' }],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
}))

describe('LecturerForm', () => {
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
})
