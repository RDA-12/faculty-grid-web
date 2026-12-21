import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import CohortFilterForm from './cohort-filter-form'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

describe('CohortFilterForm', () => {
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
    it('should render Status Angkatan and Tahun Masuk fields and action buttons', () => {
      render(<CohortFilterForm />)

      expect(screen.getByTestId('CohortFilterForm')).toBeVisible()
      expect(screen.getByLabelText('Status Angkatan')).toBeVisible()
      expect(screen.getByLabelText('Tahun Masuk')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Reset' })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Terapkan' })).toBeVisible()
    })

    it('should prefill active status and entryYear from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          status: 'active',
          entryYear: '2024',
        }),
      )

      render(<CohortFilterForm />)

      expect(screen.getByLabelText('Status Angkatan')).toHaveTextContent(
        'Aktif',
      )
      expect(screen.getByLabelText('Tahun Masuk')).toHaveValue(2024)
    })
  })

  describe('Interactions', () => {
    it('should show validation error when entryYear is out of bounds', async () => {
      const onComplete = vi.fn()
      const { user } = render(<CohortFilterForm onComplete={onComplete} />)

      await user.type(screen.getByLabelText('Tahun Masuk'), '1800')
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(screen.getByText('Minimal 1900')).toBeVisible()
      expect(pushMock).not.toHaveBeenCalled()
      expect(onComplete).not.toHaveBeenCalled()
    })

    it('should update URL with selected filters, reset page to 1, preserve search and pageSize, and call onComplete on submit', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'angkatan',
        }),
      )

      const { user } = render(<CohortFilterForm onComplete={onComplete} />)

      await user.click(screen.getByLabelText('Status Angkatan'))
      await user.click(screen.getByRole('option', { name: 'Lulus' }))
      await user.type(screen.getByLabelText('Tahun Masuk'), '2022')
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/cohorts?page=1&pageSize=25&search=angkatan&status=graduated&entryYear=2022',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should clear only filter params, reset page to 1, preserve search and pageSize, and call onComplete on Reset', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'angkatan',
          status: 'active',
          entryYear: '2024',
        }),
      )

      const { user } = render(<CohortFilterForm onComplete={onComplete} />)

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/cohorts?page=1&pageSize=25&search=angkatan',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })
})
