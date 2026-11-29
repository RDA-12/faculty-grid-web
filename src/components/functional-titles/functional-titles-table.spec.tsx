import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import FunctionalTitlesTable from './functional-titles-table'
import type { FunctionalTitle } from '@/lib/functional-titles/functional-titles.types'
import { deleteFunctionalTitleAction } from '@/lib/functional-titles/functional-titles.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('@/lib/functional-titles/functional-titles.action', () => ({
  deleteFunctionalTitleAction: vi.fn(),
}))

describe('FunctionalTitlesTable', () => {
  const functionalTitles: FunctionalTitle[] = Array.from(
    { length: 10 },
    (_, index) => ({
      id: `${index}`,
      name: `functional title ${index}`,
    }),
  )

  async function deleteFunctionalTitle(user: UserEvent, ft: FunctionalTitle) {
    // open dropdown
    await user.click(
      screen.getByRole('button', {
        name: new RegExp(ft.name, 'i'),
      }),
    )
    // click delete
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus jabatan fungsional/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())

    // click delete on dialog
    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<FunctionalTitlesTable functionalTitles={functionalTitles} />)

      expect(
        screen.getByRole('columnheader', {
          name: /nama jabatan fungsional/i,
        }),
      ).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
    })

    it('should shows correct data', () => {
      render(<FunctionalTitlesTable functionalTitles={functionalTitles} />)

      for (const ft of functionalTitles) {
        const row = screen.getByRole('row', { name: new RegExp(ft.name, 'i') })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: ft.name }),
        ).toBeInTheDocument()
      }
    })

    it('should shows empty text when functionalTitles is empty', () => {
      render(<FunctionalTitlesTable functionalTitles={[]} />)

      expect(
        screen.getByText('Belum ada jabatan fungsional yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each functional title actions', () => {
      render(<FunctionalTitlesTable functionalTitles={functionalTitles} />)

      for (const ft of functionalTitles) {
        expect(
          screen.getByRole('button', { name: new RegExp(ft.name, 'i') }),
        ).toBeVisible()
      }
    })
  })

  describe('Interactions', () => {
    it('should calls deleteFunctionalTitleAction when a functional title is deleted', async () => {
      const { user } = render(
        <FunctionalTitlesTable functionalTitles={functionalTitles} />,
      )

      await deleteFunctionalTitle(user, functionalTitles[0])

      await waitFor(() =>
        expect(deleteFunctionalTitleAction).toHaveBeenCalledExactlyOnceWith(
          functionalTitles[0].id,
        ),
      )
    })
  })

  describe('Side Effects', () => {
    it('should shows loading toast when one of functionalTitles is deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteFunctionalTitleAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <FunctionalTitlesTable functionalTitles={functionalTitles} />,
      )

      await deleteFunctionalTitle(user, functionalTitles[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${functionalTitles[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).queryByText(`Menghapus ${functionalTitles[0].name}...`),
        ).not.toBeInTheDocument(),
      )
    })

    it('should shows success toast when one of functionalTitles is successfully deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteFunctionalTitleAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <FunctionalTitlesTable functionalTitles={functionalTitles} />,
      )

      await deleteFunctionalTitle(user, functionalTitles[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${functionalTitles[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(
            `${functionalTitles[0].name} berhasil dihapus`,
          ),
        ).toBeVisible(),
      )
    })

    it('should shows error toast when one of functionalTitles is failed to be deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteFunctionalTitleAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(
        <FunctionalTitlesTable functionalTitles={functionalTitles} />,
      )

      await deleteFunctionalTitle(user, functionalTitles[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${functionalTitles[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({
          error: {
            status: 500,
            ...internalError.error,
          },
        })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(internalError.error.title),
        ).toBeVisible(),
      )
      await waitFor(() =>
        expect(
          within(toastEl).getByText(internalError.error.detail),
        ).toBeVisible(),
      )
    })
  })
})
