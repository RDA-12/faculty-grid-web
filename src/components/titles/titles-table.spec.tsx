import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import TitlesTable from './titles-table'
import { TitleScope, type Title } from '@/lib/titles/titles.types'
import {
  deleteTitleAction,
  updateTitleAction,
} from '@/lib/titles/titles.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('@/lib/titles/titles.action', () => ({
  createTitleAction: vi.fn(),
  updateTitleAction: vi.fn(),
  deleteTitleAction: vi.fn(),
}))

const TITLE_SCOPE_LABELS: Record<TitleScope, string> = {
  [TitleScope.faculty]: 'Fakultas',
  [TitleScope.program]: 'Program Studi',
}

describe('TitlesTable', () => {
  const titleScopes = [TitleScope.faculty, TitleScope.program]
  const titles: Title[] = Array.from({ length: 10 }, (_, index) => ({
    id: `${index}`,
    name: `title ${index}`,
    scope: titleScopes[index % titleScopes.length],
  }))

  async function deleteTitle(user: UserEvent, t: Title) {
    // open dropdown
    await user.click(
      screen.getByRole('button', {
        name: new RegExp(t.name, 'i'),
      }),
    )
    // click delete
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus jabatan struktural/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())

    // click delete on dialog
    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<TitlesTable titles={titles} />)

      expect(
        screen.getByRole('columnheader', { name: /nama jabatan/i }),
      ).toBeVisible()
      expect(
        screen.getByRole('columnheader', { name: /lingkup jabatan/i }),
      ).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
    })

    it('should shows correct data', () => {
      render(<TitlesTable titles={titles} />)

      for (const t of titles) {
        const row = screen.getByRole('row', { name: new RegExp(t.name, 'i') })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: t.name }),
        ).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', {
            name: TITLE_SCOPE_LABELS[t.scope],
          }),
        ).toBeInTheDocument()
      }
    })

    it('should shows empty text when titles is empty', () => {
      render(<TitlesTable titles={[]} />)

      expect(
        screen.getByText('Belum ada jabatan struktural yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each title actions', () => {
      render(<TitlesTable titles={titles} />)

      for (const t of titles) {
        expect(
          screen.getByRole('button', { name: new RegExp(t.name, 'i') }),
        ).toBeVisible()
      }
    })
  })

  describe('Interactions', () => {
    it('should open quick update dialog and call updateTitleAction with unchanged scope keeping dialog open', async () => {
      vi.mocked(updateTitleAction).mockResolvedValueOnce({
        data: {
          ...titles[0],
          name: 'Updated Title 0',
        },
      })
      const { user } = render(<TitlesTable titles={titles} />)

      await user.click(
        screen.getByRole('button', {
          name: new RegExp(titles[0].name, 'i'),
        }),
      )
      await user.click(screen.getByRole('menuitem', { name: /update cepat/i }))

      const dialogEl = screen.getByRole('dialog', {
        name: /perbarui jabatan struktural/i,
      })
      await waitFor(() => expect(dialogEl).toBeVisible())

      expect(within(dialogEl).getAllByText('Fakultas').length).toBeGreaterThan(
        0,
      )
      const inputEl = within(dialogEl).getByLabelText(/nama jabatan/i)
      expect(inputEl).toHaveValue(titles[0].name)

      await user.clear(inputEl)
      await user.type(inputEl, 'Updated Title 0')
      await user.click(
        within(dialogEl).getByRole('button', { name: /perbarui jabatan/i }),
      )

      await waitFor(() =>
        expect(updateTitleAction).toHaveBeenCalledExactlyOnceWith(
          titles[0].id,
          {
            name: 'Updated Title 0',
            scope: titles[0].scope,
          },
        ),
      )

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Updated Title 0 berhasil diperbarui'),
        ).toBeVisible(),
      )
      expect(dialogEl).toBeVisible()
    })

    it('should calls deleteTitleAction when a title is deleted', async () => {
      const { user } = render(<TitlesTable titles={titles} />)

      await deleteTitle(user, titles[0])

      await waitFor(() =>
        expect(deleteTitleAction).toHaveBeenCalledExactlyOnceWith(titles[0].id),
      )
    })
  })

  describe('Side Effects', () => {
    it('should shows loading toast when one of titles is deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteTitleAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<TitlesTable titles={titles} />)

      await deleteTitle(user, titles[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${titles[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).queryByText(`Menghapus ${titles[0].name}...`),
        ).not.toBeInTheDocument(),
      )
    })

    it('should shows success toast when one of titles is successfully deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteTitleAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<TitlesTable titles={titles} />)

      await deleteTitle(user, titles[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${titles[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(`${titles[0].name} berhasil dihapus`),
        ).toBeVisible(),
      )
    })

    it('should shows error toast when one of titles is failed to be deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteTitleAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<TitlesTable titles={titles} />)

      await deleteTitle(user, titles[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${titles[0].name}...`),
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
