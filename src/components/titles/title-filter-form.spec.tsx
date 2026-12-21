import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  ReadonlyURLSearchParams,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { render, screen } from '../../../test/rtl-helper'
import TitleFilterForm from './title-filter-form'

vi.mock('next/navigation', async (importOriginal) => {
  const actual: object = await importOriginal()
  return {
    ...actual,
    useSearchParams: vi.fn(),
    useRouter: vi.fn(),
  }
})

describe('TitleFilterForm', () => {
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
    it('should render Lingkup Jabatan field and action buttons', () => {
      render(<TitleFilterForm />)

      expect(screen.getByTestId('TitleFilterForm')).toBeVisible()
      expect(screen.getByLabelText('Lingkup Jabatan')).toBeVisible()
      expect(screen.getByRole('button', { name: 'Reset' })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Terapkan' })).toBeVisible()
    })

    it('should prefill active scope from searchParams', () => {
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          pageSize: '10',
          scope: 'program',
        }),
      )

      render(<TitleFilterForm />)

      expect(screen.getByLabelText('Lingkup Jabatan')).toHaveTextContent(
        'Program Studi',
      )
    })
  })

  describe('Interactions', () => {
    it('should update URL with selected scope, reset page to 1, preserve search and pageSize, and call onComplete on submit', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'dekan',
        }),
      )

      const { user } = render(<TitleFilterForm onComplete={onComplete} />)

      await user.click(screen.getByLabelText('Lingkup Jabatan'))
      await user.click(screen.getByRole('option', { name: 'Fakultas' }))
      await user.click(screen.getByRole('button', { name: 'Terapkan' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/titles?page=1&pageSize=25&search=dekan&scope=faculty',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })

    it('should clear scope filter, reset page to 1, preserve search and pageSize, and call onComplete on Reset', async () => {
      const onComplete = vi.fn()
      vi.mocked(useSearchParams).mockReturnValue(
        new ReadonlyURLSearchParams({
          page: '3',
          pageSize: '25',
          search: 'dekan',
          scope: 'faculty',
        }),
      )

      const { user } = render(<TitleFilterForm onComplete={onComplete} />)

      await user.click(screen.getByRole('button', { name: 'Reset' }))

      expect(pushMock).toHaveBeenCalledExactlyOnceWith(
        '/dashboard/titles?page=1&pageSize=25&search=dekan',
      )
      expect(onComplete).toHaveBeenCalledOnce()
    })
  })
})
