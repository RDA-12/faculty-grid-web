import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import { useFaculties, useFaculty } from '@/lib/faculties/faculties.hook'
import { DashboardScopeProvider } from '../nav/dashboard-scope-provider'
import FilterProgramButton from './filter-program-button'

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

describe('FilterProgramButton', () => {
  const pushMock = vi.fn()
  const useRouterMock: unknown = {
    push: pushMock,
  }
  const faculty1 = { id: 'faculty-1', name: 'Fakultas Ilmu Komputer' }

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
  })

  describe('Render', () => {
    it('should render filter button without badge when no filters are active', () => {
      render(<FilterProgramButton />)

      const button = screen.getByTestId('FilterButton')
      expect(button).toBeVisible()
      expect(button.querySelector('[data-slot="badge"]')).toBeNull()
    })

    it('should show badge count 1 when one filter is active', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          degreeLevel: 'bachelor',
        }),
      )

      render(<FilterProgramButton />)

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('1')
    })

    it('should show badge count 2 when both facultyId and degreeLevel are active in university scope', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          facultyId: 'faculty-1',
          degreeLevel: 'master',
        }),
      )

      render(<FilterProgramButton />)

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('2')
    })

    it('should exclude facultyId from badge count in faculty scope', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          facultyId: 'faculty-1',
          degreeLevel: 'doctorate',
        }),
      )

      render(
        <DashboardScopeProvider
          initialScope={{ type: 'faculty', facultyId: 'faculty-1' }}
        >
          <FilterProgramButton />
        </DashboardScopeProvider>,
      )

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('1')
    })
  })

  describe('Interactions', () => {
    it('should show ProgramFilterForm when pressed', async () => {
      const { user } = render(<FilterProgramButton />)

      await user.click(screen.getByTestId('FilterButton'))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(
        screen.getByRole('heading', { name: 'Filter Program Studi' }),
      ).toBeVisible()
      expect(screen.getByTestId('ProgramFilterForm')).toBeVisible()
    })

    it('should close dialog when ProgramFilterForm is submitted', async () => {
      const { user } = render(<FilterProgramButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('should close dialog when Reset is pressed inside ProgramFilterForm', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          degreeLevel: 'bachelor',
        }),
      )

      const { user } = render(<FilterProgramButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })
})
