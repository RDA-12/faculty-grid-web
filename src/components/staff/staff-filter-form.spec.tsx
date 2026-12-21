import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import { useFaculties, useFaculty } from '@/lib/faculties/faculties.hook'
import {
  useFunctionalTitle,
  useFunctionalTitles,
} from '@/lib/functional-titles/functional-titles.hook'
import { ProgramDegreeLevel } from '@/lib/programs/program.types'
import { useProgram, usePrograms } from '@/lib/programs/programs.hook'
import { useRank, useRanks } from '@/lib/rank/rank.hook'
import { RankType } from '@/lib/rank/rank.types'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import StaffFilterForm from './staff-filter-form'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

vi.mock('@/lib/faculties/faculties.hook', () => ({
  useFaculties: vi.fn(),
  useFaculty: vi.fn(),
}))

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

describe('StaffFilterForm', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
  }
  const faculty1 = { id: 'faculty-1', name: 'Fakultas Ilmu Komputer' }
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
    name: 'Arsiparis',
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(useSearchParams).mockReturnValue(
      new ReadonlyURLSearchParams({ pageSize: '10' }),
    )
    vi.mocked(useFaculties).mockReturnValue({
      faculties: {
        data: [faculty1],
        pagination: { page: 1, pageSize: 10, total: 1 },
      },
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
    vi.mocked(useFaculty).mockReturnValue({
      faculty: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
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
    it('should render all staff filter fields in university scope', () => {
      render(<StaffFilterForm />)

      expect(screen.getByTestId('StaffFilterForm')).toBeVisible()
      expect(
        screen.getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toBeVisible()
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

    it('should hide Fakultas and Program Studi in faculty and program scopes', () => {
      const { rerender } = render(
        <DashboardScopeProvider
          initialScope={{ type: 'faculty', facultyId: 'faculty-1' }}
        >
          <StaffFilterForm />
        </DashboardScopeProvider>,
      )

      expect(
        screen.queryByRole('combobox', { name: 'Pilih fakultas' }),
      ).toBeNull()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeNull()
      expect(screen.getByLabelText('Status Kepegawaian')).toBeVisible()

      rerender(
        <DashboardScopeProvider
          initialScope={{ type: 'program', programId: 'program-1' }}
        >
          <StaffFilterForm />
        </DashboardScopeProvider>,
      )

      expect(
        screen.queryByRole('combobox', { name: 'Pilih fakultas' }),
      ).toBeNull()
      expect(
        screen.queryByRole('combobox', { name: 'Pilih program studi' }),
      ).toBeNull()
    })

    it('should prefill active filter values from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          facultyId: 'faculty-1',
          programId: 'program-1',
          employmentStatus: 'contract',
          academicDegree: 'bachelor',
          rankId: 'rank-1',
          functionalTitleId: 'ft-1',
        }),
      )
      vi.mocked(useFaculty).mockReturnValue({
        faculty: faculty1,
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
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

      render(<StaffFilterForm />)

      expect(useFaculty).toHaveBeenCalledWith('faculty-1')
      expect(useProgram).toHaveBeenCalledWith('program-1')
      expect(useRank).toHaveBeenCalledWith('rank-1')
      expect(useFunctionalTitle).toHaveBeenCalledWith('ft-1')
      expect(
        screen.getByRole('combobox', { name: 'Pilih fakultas' }),
      ).toHaveValue('Fakultas Ilmu Komputer')
      expect(
        screen.getByRole('combobox', { name: 'Pilih program studi' }),
      ).toHaveValue('Sistem Informasi')
      expect(screen.getByLabelText('Status Kepegawaian')).toHaveTextContent(
        'Kontrak',
      )
      expect(screen.getByLabelText('Pendidikan Terakhir')).toHaveTextContent(
        'S1 - Sarjana',
      )
      expect(
        screen.getByRole('combobox', { name: 'Pilih pangkat/golongan' }),
      ).toHaveValue('Penata Muda')
      expect(
        screen.getByRole('combobox', { name: 'Pilih jabatan fungsional' }),
      ).toHaveValue('Arsiparis')
    })
  })

  describe('Interactions', () => {
    it('should update URL with selected filters, reset page to 1, preserve search and pageSize, and call onComplete on submit', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'siti',
        }),
      )

      const { user } = render(<StaffFilterForm onComplete={onComplete} />)

      await user.click(screen.getByRole('combobox', { name: 'Pilih fakultas' }))
      await user.click(
        screen.getByRole('option', { name: 'Fakultas Ilmu Komputer' }),
      )

      await user.click(screen.getByLabelText('Status Kepegawaian'))
      await user.click(screen.getByRole('option', { name: 'ASN' }))

      await user.click(screen.getByLabelText('Pendidikan Terakhir'))
      await user.click(screen.getByRole('option', { name: 'S1 - Sarjana' }))

      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/staff?page=1&pageSize=25&search=siti&facultyId=faculty-1&employmentStatus=asn&academicDegree=bachelor',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should clear only filter params, reset page to 1, preserve search and pageSize, and call onComplete on Reset', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'siti',
          facultyId: 'faculty-1',
          employmentStatus: 'asn',
        }),
      )

      const { user } = render(<StaffFilterForm onComplete={onComplete} />)

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/staff?page=1&pageSize=25&search=siti',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })
})
