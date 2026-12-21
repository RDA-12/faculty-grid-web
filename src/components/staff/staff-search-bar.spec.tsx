import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '../../../test/rtl-helper'
import StaffSearchBar from './staff-search-bar'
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

describe('StaffSearchBar', () => {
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
      render(<StaffSearchBar />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(screen.getByPlaceholderText('Siti Rahayu')).toBeVisible()
      expect(inputEl).toHaveValue('')
    })

    it('should show search input with default value when provided', () => {
      render(<StaffSearchBar initialParams={{ search: 'siti' }} />)

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toBeVisible()
      expect(inputEl).toHaveValue('siti')
    })

    it('should show clear search input button', () => {
      render(<StaffSearchBar initialParams={{ search: 'siti' }} />)

      expect(screen.getByRole('button', { name: /hapus/i })).toBeVisible()
    })

    it('should show filter staff button', () => {
      render(<StaffSearchBar />)

      expect(screen.getByTestId('FilterButton')).toBeVisible()
    })

    it('should show add staff button', () => {
      render(<StaffSearchBar />)

      expect(screen.getByTestId('AddStaffButton')).toBeVisible()
    })
  })

  describe('Interactions', () => {
    it('should push to correct destination when searched', async () => {
      const { user } = render(<StaffSearchBar />)

      await user.type(screen.getByLabelText(/search/i), 'siti')
      await user.keyboard('{Enter}')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/staff?pageSize=10&page=1&search=siti',
      )
    })

    it('should clear search input and push new route when clear search button is pressed', async () => {
      const { user } = render(<StaffSearchBar />)

      await user.type(screen.getByLabelText(/search/i), 'siti')

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('siti')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/staff?pageSize=10&page=1',
      )
    })

    it('should clear prefilled search input and push new route when clear search button is pressed', async () => {
      const { user } = render(
        <StaffSearchBar initialParams={{ search: 'siti' }} />,
      )

      const inputEl = screen.getByLabelText(/search/i)
      expect(inputEl).toHaveValue('siti')

      await user.click(screen.getByRole('button', { name: /hapus/i }))
      expect(inputEl).toHaveValue('')

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/staff?pageSize=10&page=1',
      )
    })

    it('should preserve active filters when clearing search input', async () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'siti',
          facultyId: 'faculty-1',
          employmentStatus: 'asn',
        }),
      )

      const { user } = render(
        <StaffSearchBar initialParams={{ search: 'siti' }} />,
      )

      await user.click(screen.getByRole('button', { name: /hapus/i }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/staff?page=1&pageSize=25&facultyId=faculty-1&employmentStatus=asn',
      )
    })
  })
})
