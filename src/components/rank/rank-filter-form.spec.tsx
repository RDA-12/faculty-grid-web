import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import RankFilterForm from './rank-filter-form'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

describe('RankFilterForm', () => {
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
    it('should render Jenis Pangkat/Golongan field and action buttons', () => {
      render(<RankFilterForm />)

      expect(screen.getByTestId('RankFilterForm')).toBeVisible()
      expect(screen.getByLabelText('Jenis Pangkat/Golongan')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Reset' })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Terapkan' })).toBeVisible()
    })

    it('should prefill active type from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          type: 'military',
        }),
      )

      render(<RankFilterForm />)

      expect(screen.getByLabelText('Jenis Pangkat/Golongan')).toHaveTextContent(
        'Militer',
      )
    })
  })

  describe('Interactions', () => {
    it('should update URL with selected type, reset page to 1, preserve search and pageSize, and call onComplete on submit', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'penata',
        }),
      )

      const { user } = render(<RankFilterForm onComplete={onComplete} />)

      await user.click(screen.getByLabelText('Jenis Pangkat/Golongan'))
      await user.click(screen.getByRole('option', { name: 'ASN' }))
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/ranks?page=1&pageSize=25&search=penata&type=asn',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should clear type filter, reset page to 1, preserve search and pageSize, and call onComplete on Reset', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'penata',
          type: 'asn',
        }),
      )

      const { user } = render(<RankFilterForm onComplete={onComplete} />)

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/ranks?page=1&pageSize=25&search=penata',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })
})
