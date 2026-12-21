import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import {
  useFunctionalTitle,
  useFunctionalTitles,
} from '@/lib/functional-titles/functional-titles.hook'
import { LecturerType } from '@/lib/lecturers/lecturer.types'
import { ProgramDegreeLevel } from '@/lib/programs/program.types'
import { useProgram, usePrograms } from '@/lib/programs/programs.hook'
import { useRank, useRanks } from '@/lib/rank/rank.hook'
import { RankType } from '@/lib/rank/rank.types'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import LecturerFilterForm from './lecturer-filter-form'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/programs/programs.hook', () => ({
  usePrograms: vi.fn(),
  useProgram: vi.fn(),
}))

vi.mock('@/lib/rank/rank.hook', () => ({
  useRanks: vi.fn(),
  useRank: vi.fn(),
}))

vi.mock('@/lib/functional-titles/functional-titles.hook', () => ({
  useFunctionalTitles: vi.fn(),
  useFunctionalTitle: vi.fn(),
}))

describe('LecturerFilterForm', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
  }
  const program1 = {
    id: 'program-1',
    facultyId: 'faculty-1',
    name: 'Sistem Informasi',
    degreeLevel: ProgramDegreeLevel.bachelor,
  }
  const rank1 = {
    id: 'rank-1',
    name: 'Penata Muda',
    shortName: 'III/a',
    type: RankType.asn,
  }
  const functionalTitle1 = {
    id: 'ft-1',
    name: 'Lektor',
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(useSearchParams).mockReturnValue(
      new ReadonlyURLSearchParams({ pageSize: '10' }),
    )
    vi.mocked(usePrograms).mockReturnValue({
      programs: {
        data: [program1],
        pagination: { page: 1, pageSize: 10, total: 1 },
      },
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
    vi.mocked(useRanks).mockReturnValue({
      ranks: {
        data: [rank1],
        pagination: { page: 1, pageSize: 10, total: 1 },
      },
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
    vi.mocked(useFunctionalTitles).mockReturnValue({
      functionalTitles: {
        data: [functionalTitle1],
        pagination: { page: 1, pageSize: 10, total: 1 },
      },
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
  })

  describe('Render', () => {
    it('should render all internal lecturer filter fields in university scope', () => {
      render(<LecturerFilterForm />)

      expect(screen.getByTestId('LecturerFilterForm')).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeVisible()
      expect(screen.getByLabelText('Status Kepegawaian')).toBeVisible()
      expect(screen.getByLabelText('Pendidikan Terakhir')).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      ).toBeVisible()
    })

    it('should hide Program Studi field in program scope', () => {
      render(
        <DashboardScopeProvider
          initialScope={{ type: 'program', programId: 'program-1' }}
        >
          <LecturerFilterForm />
        </DashboardScopeProvider>,
      )

      expect(
        screen.queryByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeNull()
      expect(screen.getByLabelText('Status Kepegawaian')).toBeVisible()
    })

    it('should render only Pendidikan Terakhir when lecturerType is guest', () => {
      render(<LecturerFilterForm lecturerType={LecturerType.guest} />)

      expect(screen.getByLabelText('Pendidikan Terakhir')).toBeVisible()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeNull()
      expect(screen.queryByLabelText('Status Kepegawaian')).toBeNull()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toBeNull()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      ).toBeNull()
    })

    it('should prefill active filter values from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          programId: 'program-1',
          employmentStatus: 'asn',
          academicDegree: 'doctorate',
          rankId: 'rank-1',
          functionalTitleId: 'ft-1',
        }),
      )
      vi.mocked(useProgram).mockReturnValue({
        program: program1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useRank).mockReturnValue({
        rank: rank1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(useFunctionalTitle).mockReturnValue({
        functionalTitle: functionalTitle1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<LecturerFilterForm />)

      expect(useProgram).toHaveBeenCalledWith('program-1')
      expect(useRank).toHaveBeenCalledWith('rank-1')
      expect(useFunctionalTitle).toHaveBeenCalledWith('ft-1')
      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toHaveValue('Sistem Informasi')
      expect(screen.getByLabelText('Status Kepegawaian')).toHaveTextContent(
        'ASN',
      )
      expect(screen.getByLabelText('Pendidikan Terakhir')).toHaveTextContent(
        'S3 - Doktor',
      )
      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toHaveValue('Penata Muda')
      expect(
        screen.getByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      ).toHaveValue('Lektor')
    })
  })

  describe('Interactions', () => {
    it('should update URL for internal lecturers, reset page to 1, preserve search and pageSize, and call onComplete on submit', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'budi',
        }),
      )

      const { user } = render(<LecturerFilterForm onComplete={onComplete} />)

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      )
      await user.click(screen.getByRole('option', { name: 'Sistem Informasi' }))

      await user.click(screen.getByLabelText('Status Kepegawaian'))
      await user.click(screen.getByRole('option', { name: 'ASN' }))

      await user.click(screen.getByLabelText('Pendidikan Terakhir'))
      await user.click(screen.getByRole('option', { name: 'S2 - Magister' }))

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      )
      await user.click(screen.getByRole('option', { name: 'Penata Muda' }))

      await user.click(
        screen.getByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      )
      await user.click(screen.getByRole('option', { name: 'Lektor' }))

      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/lecturers?page=1&pageSize=25&search=budi&programId=program-1&employmentStatus=asn&academicDegree=master&rankId=rank-1&functionalTitleId=ft-1',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should update URL to guest-lecturers when lecturerType is guest', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '2',
          pageSize: '10',
          search: 'andi',
        }),
      )

      const { user } = render(
        <LecturerFilterForm
          lecturerType={LecturerType.guest}
          onComplete={onComplete}
        />,
      )

      await user.click(screen.getByLabelText('Pendidikan Terakhir'))
      await user.click(screen.getByRole('option', { name: 'S3 - Doktor' }))
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/guest-lecturers?page=1&pageSize=10&search=andi&academicDegree=doctorate',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should clear only filter params, reset page to 1, preserve search and pageSize, and call onComplete on Reset', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'budi',
          programId: 'program-1',
          employmentStatus: 'asn',
          academicDegree: 'doctorate',
          rankId: 'rank-1',
          functionalTitleId: 'ft-1',
        }),
      )

      const { user } = render(<LecturerFilterForm onComplete={onComplete} />)

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/lecturers?page=1&pageSize=25&search=budi',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })
})
