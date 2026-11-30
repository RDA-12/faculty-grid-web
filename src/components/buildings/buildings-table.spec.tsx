import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import BuildingsTable from './buildings-table'
import type { Building } from '@/lib/buildings/building.types'
import {
  deleteBuildingAction,
  updateBuildingAction,
} from '@/lib/buildings/buildings.action'
import type { ActionState } from '@/lib/common/types'
import { internalError } from '../../../test/mock/http-response/common.response'

vi.mock('@/lib/buildings/buildings.action', () => ({
  createBuildingAction: vi.fn(),
  updateBuildingAction: vi.fn(),
  deleteBuildingAction: vi.fn(),
}))

describe('BuildingsTable', () => {
  const buildings: Building[] = Array.from({ length: 10 }, (_, index) => ({
    id: `${index}`,
    name: `Gedung ${index}`,
  }))

  async function deleteBuilding(user: UserEvent, building: Building) {
    // open dropdown
    await user.click(
      screen.getByRole('button', {
        name: new RegExp(building.name, 'i'),
      }),
    )
    // click delete
    await user.click(screen.getByRole('menuitem', { name: /hapus/i }))
    const dialogEl = screen.getByRole('alertdialog', {
      name: /hapus gedung/i,
    })
    await waitFor(() => expect(dialogEl).toBeVisible())

    // click delete on dialog
    await user.click(within(dialogEl).getByRole('button', { name: /hapus/i }))
  }

  describe('Render', () => {
    it('should shows correct header', () => {
      render(<BuildingsTable buildings={buildings} />)

      expect(
        screen.getByRole('columnheader', {
          name: /nama gedung/i,
        }),
      ).toBeVisible()
      expect(screen.getByRole('columnheader', { name: /#/i })).toBeVisible()
    })

    it('should shows correct data', () => {
      render(<BuildingsTable buildings={buildings} />)

      for (const building of buildings) {
        const row = screen.getByRole('row', {
          name: new RegExp(building.name, 'i'),
        })
        expect(row).toBeInTheDocument()
        expect(
          within(row).getByRole('cell', { name: building.name }),
        ).toBeInTheDocument()
      }
    })

    it('should shows empty text when buildings is empty', () => {
      render(<BuildingsTable buildings={[]} />)

      expect(
        screen.getByText('Belum ada gedung yang ditambahkan'),
      ).toBeVisible()
    })

    it('should shows each building actions', () => {
      render(<BuildingsTable buildings={buildings} />)

      for (const building of buildings) {
        expect(
          screen.getByRole('button', { name: new RegExp(building.name, 'i') }),
        ).toBeVisible()
      }
    })
  })

  describe('Interactions', () => {
    it('should open quick update dialog and call updateBuildingAction keeping dialog open', async () => {
      vi.mocked(updateBuildingAction).mockResolvedValueOnce({
        data: {
          id: buildings[0].id,
          name: 'Updated Gedung 0',
        },
      })
      const { user } = render(<BuildingsTable buildings={buildings} />)

      await user.click(
        screen.getByRole('button', {
          name: new RegExp(buildings[0].name, 'i'),
        }),
      )
      await user.click(screen.getByRole('menuitem', { name: /update cepat/i }))

      const dialogEl = screen.getByRole('dialog', {
        name: /perbarui gedung/i,
      })
      await waitFor(() => expect(dialogEl).toBeVisible())

      const inputEl = within(dialogEl).getByLabelText(/nama gedung/i)
      expect(inputEl).toHaveValue(buildings[0].name)

      await user.clear(inputEl)
      await user.type(inputEl, 'Updated Gedung 0')
      await user.click(
        within(dialogEl).getByRole('button', {
          name: /perbarui gedung/i,
        }),
      )

      await waitFor(() =>
        expect(updateBuildingAction).toHaveBeenCalledExactlyOnceWith(
          buildings[0].id,
          {
            name: 'Updated Gedung 0',
          },
        ),
      )

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Updated Gedung 0 berhasil diperbarui'),
        ).toBeVisible(),
      )
      expect(dialogEl).toBeVisible()
    })

    it('should calls deleteBuildingAction when a building is deleted', async () => {
      const { user } = render(<BuildingsTable buildings={buildings} />)

      await deleteBuilding(user, buildings[0])

      await waitFor(() =>
        expect(deleteBuildingAction).toHaveBeenCalledExactlyOnceWith(
          buildings[0].id,
        ),
      )
    })
  })

  describe('Side Effects', () => {
    it('should shows loading toast when one of buildings is deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteBuildingAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<BuildingsTable buildings={buildings} />)

      await deleteBuilding(user, buildings[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${buildings[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).queryByText(`Menghapus ${buildings[0].name}...`),
        ).not.toBeInTheDocument(),
      )
    })

    it('should shows success toast when one of buildings is successfully deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteBuildingAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<BuildingsTable buildings={buildings} />)

      await deleteBuilding(user, buildings[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${buildings[0].name}...`),
        ).toBeVisible(),
      )

      act(() => {
        resolve({ data: true })
      })

      const toastEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(
          within(toastEl).getByText(`${buildings[0].name} berhasil dihapus`),
        ).toBeVisible(),
      )
    })

    it('should shows error toast when one of buildings is failed to be deleted', async () => {
      let resolve!: (v: ActionState<string, boolean>) => void
      vi.mocked(deleteBuildingAction).mockImplementationOnce(
        () => new Promise((r) => (resolve = r)),
      )
      const { user } = render(<BuildingsTable buildings={buildings} />)

      await deleteBuilding(user, buildings[0])

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText(`Menghapus ${buildings[0].name}...`),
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
