import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import CohortsSearchBar from './cohorts-search-bar'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

describe('CohortsSearchBar', () => {
  const pushMock = vi.fn().mockReturnValue({})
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
    it('should show search input', () => {
      render(<CohortsSearchBar />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(screen.getByPlaceholderText('Angkatan 2026')).toBeVisible()
      expect(inputEl).toHaveValue('')
    })

    it('should show search input with default value when provided', () => {
      render(<CohortsSearchBar initialParams={{ search: '2026' }} />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(inputEl).toHaveValue('2026')
    })

    it('should show clear search input button', () => {
      render(<CohortsSearchBar initialParams={{ search: '2026' }} />)

      expect(screen.getByRole('button', { name: /hapus/i })).toBeVisible()
    })

    it('should show filter cohort button', () => {
      render(<CohortsSearchBar />)

      expect(screen.getByTestId('FilterButton')).toBeVisible()
    })

    it('should show add cohort button', () => {
      render(<CohortsSearchBar />)

      expect(screen.getByTestId('AddCohortButton')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should push to correct destination when searched', async () => {
      const { user } = render(<CohortsSearchBar />)

      await user.type(screen.getByLabelText(/search/i), '2026')
      await user.keyboard('{Enter}')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/cohorts?pageSize=10&page=1&search=2026',
      )
    })

    it('should clear search input and push new route when clear search button is pressed', async () => {
      const { user } = render(<CohortsSearchBar />)

      await user.type(screen.getByLabelText(/search/i), '2026')

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('2026')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/cohorts?pageSize=10&page=1',
      )
    })

    it('should clear prefilled search input and push new route when clear search button is pressed', async () => {
      const { user } = render(
        <CohortsSearchBar initialParams={{ search: '2026' }} />,
      )

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('2026')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/cohorts?pageSize=10&page=1',
      )
    })

    it('should preserve active filters when clearing search input', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: '2026',
          status: 'active',
          entryYear: '2026',
        }),
      )

      const { user } = render(
        <CohortsSearchBar initialParams={{ search: '2026' }} />,
      )

      await user.click(screen.getByRole('button', { name: /hapus/i }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/cohorts?page=1&pageSize=25&status=active&entryYear=2026',
      )
    })
  })
})
