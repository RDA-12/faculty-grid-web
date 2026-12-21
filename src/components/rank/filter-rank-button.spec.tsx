import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import FilterRankButton from './filter-rank-button'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

describe('FilterRankButton', () => {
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
      render(<FilterRankButton />)

      const button = screen.getByTestId('FilterButton')
      expect(button).toBeVisible()
      expect(button.querySelector('[data-slot="badge"]')).toBeNull()
    })

    it('should show badge count 1 when type filter is active', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          type: 'asn',
        }),
      )

      render(<FilterRankButton />)

      const badge = screen
        .getByTestId('FilterButton')
        .querySelector('[data-slot="badge"]')
      expect(badge).not.toBeNull()
      expect(badge).toHaveTextContent('1')
    })
  })

  describe('Interactions', () => {
    it('should show RankFilterForm when pressed', async () => {
      const { user } = render(<FilterRankButton />)

      await user.click(screen.getByTestId('FilterButton'))

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(
        screen.getByRole('heading', { name: 'Filter Pangkat/Golongan' }),
      ).toBeVisible()
      expect(screen.getByTestId('RankFilterForm')).toBeVisible()
    })

    it('should close dialog when RankFilterForm is submitted', async () => {
      const { user } = render(<FilterRankButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('should close dialog when Reset is pressed inside RankFilterForm', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          type: 'asn',
        }),
      )

      const { user } = render(<FilterRankButton />)

      await user.click(screen.getByTestId('FilterButton'))
      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })
})
