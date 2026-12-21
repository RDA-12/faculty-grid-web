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
import { useProgram, usePrograms } from '@/lib/programs/programs.hook'
import { useRank, useRanks } from '@/lib/rank/rank.hook'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import FilterLecturerButton from './filter-lecturer-button'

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

describe('FilterLecturerButton', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
  }

  beforeEach(() => {
    vi.mocked(useRouter).mockImplementation(
      () => useRouterMock as AppRouterInstance,
    )
    vi.mocked(useSearchParams).mockReturnValue(
      new ReadonlyURLSearchParams({ pageSize: '10' }),
    )
    vi.mocked(usePrograms).mockReturnValue({
      programs: { data: [], pagination: { page: 1, pageSize: 10, total: 0 } },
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
      ranks: { data: [], pagination: { page: 1, pageSize: 10, total: 0 } },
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
        data: [],
        pagination: { page: 1, pageSize: 10, total: 0 },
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
    it('should render filter button without badge when no filters are active', () => {
      render(<FilterLecturerButton />)

      const button = screen.getByTestId('FilterButton')
      expect(button).toBeVisible()
      expect(button.querySelector('[data-slot="badge"]')).toBeNull()
    })

    it('should show badge count 5 when all internal filters are active in university scope', () => {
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

      render(<FilterLecturerButton />)

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('5')
    })

    it('should exclude programId from badge count in program scope', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          programId: 'program-1',
          employmentStatus: 'asn',
        }),
      )

      render(
        <DashboardScopeProvider
          initialScope={{ type: 'program', programId: 'program-1' }}
        >
          <FilterLecturerButton />
        </DashboardScopeProvider>,
      )

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('1')
    })

    it('should count only academicDegree for guest lecturers', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          programId: 'program-1',
          employmentStatus: 'asn',
          academicDegree: 'master',
        }),
      )

      render(<FilterLecturerButton lecturerType={LecturerType.guest} />)

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('1')
    })
  })

  describe('Interactions', () => {
    it('should show LecturerFilterForm with internal title when pressed', async () => {
      const { user } = render(<FilterLecturerButton />)

      await user.click(screen.getByTestId('FilterButton'))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(
        screen.getByRole('heading', { name: 'Filter Dosen Tetap' }),
      ).toBeVisible()
      expect(screen.getByTestId('LecturerFilterForm')).toBeVisible()
    })

    it('should show guest title when lecturerType is guest', async () => {
      const { user } = render(
        <FilterLecturerButton lecturerType={LecturerType.guest} />,
      )

      await user.click(screen.getByTestId('FilterButton'))

      expect(
        screen.getByRole('heading', { name: 'Filter Dosen Tamu' }),
      ).toBeVisible()
    })

    it('should close dialog when LecturerFilterForm is submitted', async () => {
      const { user } = render(<FilterLecturerButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('should close dialog when Reset is pressed inside LecturerFilterForm', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          academicDegree: 'master',
        }),
      )

      const { user } = render(<FilterLecturerButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })
})
