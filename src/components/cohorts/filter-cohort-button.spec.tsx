import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import FilterCohortButton from './filter-cohort-button'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

describe('FilterCohortButton', () => {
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
  })

  describe('Render', () => {
    it('should render filter button without badge when no filters are active', () => {
      render(<FilterCohortButton />)

      const button = screen.getByTestId('FilterButton')
      expect(button).toBeVisible()
      expect(button.querySelector('[data-slot="badge"]')).toBeNull()
    })

    it('should show badge count 2 when status and entryYear filters are active', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          status: 'active',
          entryYear: '2025',
        }),
      )

      render(<FilterCohortButton />)

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('2')
    })
  })

  describe('Interactions', () => {
    it('should show CohortFilterForm when pressed', async () => {
      const { user } = render(<FilterCohortButton />)

      await user.click(screen.getByTestId('FilterButton'))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(
        screen.getByRole('heading', { name: 'Filter Angkatan' }),
      ).toBeVisible()
      expect(screen.getByTestId('CohortFilterForm')).toBeVisible()
    })

    it('should close dialog when CohortFilterForm is submitted', async () => {
      const { user } = render(<FilterCohortButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('should close dialog when Reset is pressed inside CohortFilterForm', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          status: 'active',
        }),
      )

      const { user } = render(<FilterCohortButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })
})
