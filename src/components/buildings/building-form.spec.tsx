import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import { createBuildingAction } from '@/lib/buildings/buildings.action'
import { ActionState } from '@/lib/common/types'
import { Building } from '@/lib/buildings/building.types'
import BuildingForm from './building-form'
import type { CreateBuildingRequest } from '@/lib/buildings/buildings.schema'

vi.mock('@/lib/buildings/buildings.action', () => ({
  createBuildingAction: vi.fn(),
}))

describe('BuildingForm', () => {
  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /buat gedung/i }))
  }

  async function inputName(user: UserEvent, name: string) {
    const inputEl = screen.getByLabelText(/nama gedung/i)
    await user.type(inputEl, name)
    return inputEl
  }

  describe('Render', () => {
    it('should shows name field', () => {
      render(<BuildingForm />)

      expect(screen.getByLabelText(/nama gedung/i)).toBeVisible()
      expect(screen.getByPlaceholderText(/gedung a/i)).toBeVisible()
    })

    it('should shows save button', () => {
      render(<BuildingForm />)

      expect(screen.getByRole('button', { name: /buat gedung/i })).toBeVisible()
    })

    it('should disable save button and show spinner when pending', async () => {
      let resolveAction!: (v: ActionState<unknown, Building>) => void
      vi.mocked(createBuildingAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<BuildingForm />)

      await inputName(user, 'gedung')
      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat gedung/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: undefined })
      })

      expect(
        screen.getByRole('button', { name: /buat gedung/i }),
      ).not.toBeDisabled()
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should shows error when submit with invalid name', async () => {
      const { user } = render(<BuildingForm />)

      await clickSubmit(user)

      expect(await screen.findByText('Wajib diisi')).toBeVisible()
      expect(createBuildingAction).not.toHaveBeenCalled()
    })

    it('should shows error toast when createBuildingAction is failed', async () => {
      vi.mocked(createBuildingAction).mockResolvedValue({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<BuildingForm />)

      await inputName(user, 'gedung')
      await clickSubmit(user)

      const regionEL = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEL).getByText('Error title')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEL).getByText('Error detail')).toBeVisible(),
      )
    })

    it('should shows success toast when createBuildingAction is success', async () => {
      vi.mocked(createBuildingAction).mockResolvedValue({
        data: {
          id: 'id',
          name: 'Gedung baru',
        },
      })

      const { user } = render(<BuildingForm />)

      await inputName(user, 'gedung')
      await clickSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Gedung baru berhasil dibuat'),
        ).toBeVisible(),
      )
    })
  })

  describe('Interactions', () => {
    it('allows input name', async () => {
      const { user } = render(<BuildingForm />)

      const nameInputEl = await inputName(user, 'gedung a')

      expect(nameInputEl).toHaveValue('gedung a')
    })

    it('should call createBuildingAction with correct data', async () => {
      const { user } = render(<BuildingForm />)

      await inputName(user, 'gedung a')
      await clickSubmit(user)

      const expectedArgs: CreateBuildingRequest = {
        name: 'gedung a',
      }
      await waitFor(() =>
        expect(createBuildingAction).toHaveBeenCalledExactlyOnceWith(
          expectedArgs,
        ),
      )
    })
  })
})
