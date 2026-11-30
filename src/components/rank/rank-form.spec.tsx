import { describe, expect, it, vi } from 'vitest'
import {
  act,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import { createRankAction, updateRankAction } from '@/lib/rank/rank.action'
import type { ActionState } from '@/lib/common/types'
import { Rank, RankType } from '@/lib/rank/rank.types'
import RankForm from './rank-form'
import type {
  CreateRankRequest,
  UpdateRankRequest,
} from '@/lib/rank/rank.schema'

vi.mock('@/lib/rank/rank.action', () => ({
  createRankAction: vi.fn(),
  updateRankAction: vi.fn(),
}))

describe('RankForm', () => {
  async function clickSubmit(user: UserEvent) {
    await user.click(
      screen.getByRole('button', { name: /buat pangkat\/golongan/i }),
    )
  }

  async function inputName(user: UserEvent, name: string) {
    const inputEl = screen.getByLabelText(/nama pangkat\/golongan/i)
    await user.type(inputEl, name)
    return inputEl
  }

  async function inputShortName(user: UserEvent, shortName: string) {
    const inputEl = screen.getByLabelText(/singkatan/i)
    await user.type(inputEl, shortName)
    return inputEl
  }

  async function selectType(user: UserEvent, typeName: string) {
    const triggerEl = screen.getByRole('combobox')
    await user.click(triggerEl)
    await user.click(screen.getByRole('option', { name: typeName }))
  }

  describe('Render', () => {
    it('should show type selector', () => {
      render(<RankForm />)

      expect(screen.getByText('Pilih jenis pangkat/golongan')).toBeVisible()
    })

    it('should show name field', () => {
      render(<RankForm />)

      expect(screen.getByLabelText(/nama pangkat\/golongan/i)).toBeVisible()
      expect(
        screen.getByPlaceholderText(/penata muda tingkat 1 iii\/a/i),
      ).toBeVisible()
    })

    it('should show shortName field', () => {
      render(<RankForm />)

      expect(screen.getByLabelText(/singkatan/i)).toBeVisible()
      expect(screen.getByPlaceholderText(/penda tk\. 1 iii\/a/i)).toBeVisible()
    })

    it('should show save button', () => {
      render(<RankForm />)

      expect(
        screen.getByRole('button', { name: /buat pangkat\/golongan/i }),
      ).toBeVisible()
    })

    it('should disable save button and show spinner when pending', async () => {
      let resolveAction!: (v: ActionState<unknown, Rank>) => void
      vi.mocked(createRankAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<RankForm />)

      await selectType(user, 'ASN')
      await inputName(user, 'Penata Muda Tingkat 1 III/a')
      await inputShortName(user, 'Penda Tk. 1 III/a')
      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat pangkat\/golongan/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({
          data: {
            id: 'id',
            name: 'Penata Muda Tingkat 1 III/a',
            shortName: 'Penda Tk. 1 III/a',
            type: RankType.asn,
          },
        })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat pangkat\/golongan/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show error when submit with invalid form', async () => {
      vi.mocked(createRankAction).mockResolvedValue({
        errors: {
          name: 'Wajib diisi',
          shortName: 'Wajib diisi',
          type: 'Wajib diisi',
        },
      })

      const { user } = render(<RankForm />)

      await clickSubmit(user)

      const errorMessages = screen.getAllByText('Wajib diisi')
      expect(errorMessages.length).toBeGreaterThan(0)
    })

    it('should show error toast when createRankAction is failed', async () => {
      vi.mocked(createRankAction).mockResolvedValue({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<RankForm />)

      await selectType(user, 'ASN')
      await inputName(user, 'Penata Muda Tingkat 1 III/a')
      await inputShortName(user, 'Penda Tk. 1 III/a')
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Error title')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEl).getByText('Error detail')).toBeVisible(),
      )
    })

    it('should show success toast when createRankAction is success', async () => {
      vi.mocked(createRankAction).mockResolvedValue({
        data: {
          id: 'id',
          name: 'Penata Muda Tingkat 1 III/a',
          shortName: 'Penda Tk. 1 III/a',
          type: RankType.asn,
        },
      })

      const { user } = render(<RankForm />)

      await selectType(user, 'ASN')
      await inputName(user, 'Penata Muda Tingkat 1 III/a')
      await inputShortName(user, 'Penda Tk. 1 III/a')
      await clickSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Penata Muda Tingkat 1 III/a berhasil dibuat'),
        ).toBeVisible(),
      )
    })
  })

  describe('Interactions', () => {
    it('allows inputting name', async () => {
      const { user } = render(<RankForm />)

      const nameInputEl = await inputName(user, 'Pembina (IV/a)')

      expect(nameInputEl).toHaveValue('Pembina (IV/a)')
    })

    it('allows inputting shortName', async () => {
      const { user } = render(<RankForm />)

      const shortNameInputEl = await inputShortName(user, 'Pembina IV/a')

      expect(shortNameInputEl).toHaveValue('Pembina IV/a')
    })

    it('allows selecting rank type', async () => {
      const { user } = render(<RankForm />)

      await selectType(user, 'Militer')

      const values = screen.getAllByText('Militer')
      expect(values.length).toBeGreaterThan(0)
    })

    it('should call createRankAction with correct data', async () => {
      const { user } = render(<RankForm />)

      await selectType(user, 'ASN')
      await inputName(user, 'Penata Muda Tingkat 1 III/a')
      await inputShortName(user, 'Penda Tk. 1 III/a')
      await clickSubmit(user)

      const expectedArgs: CreateRankRequest = {
        name: 'Penata Muda Tingkat 1 III/a',
        shortName: 'Penda Tk. 1 III/a',
        type: RankType.asn,
      }
      expect(createRankAction).toHaveBeenCalledExactlyOnceWith(expectedArgs)
    })
  })

  describe('Update mode', () => {
    const initialData: Rank = {
      id: 'rank-1',
      name: 'Penata Muda Tingkat 1 III/a',
      shortName: 'Penda Tk. 1 III/a',
      type: RankType.asn,
    }

    async function clickUpdateSubmit(user: UserEvent) {
      await user.click(
        screen.getByRole('button', { name: /perbarui pangkat\/golongan/i }),
      )
    }

    it('should prefill type, name, and shortName fields', () => {
      render(<RankForm initialData={initialData} />)

      expect(screen.getAllByText('ASN').length).toBeGreaterThan(0)
      expect(screen.getByLabelText(/nama pangkat\/golongan/i)).toHaveValue(
        initialData.name,
      )
      expect(screen.getByLabelText(/singkatan/i)).toHaveValue(
        initialData.shortName,
      )
      expect(
        screen.getByRole('button', { name: /perbarui pangkat\/golongan/i }),
      ).toBeVisible()
    })

    it('should disable save button and show spinner when update is pending', async () => {
      let resolveAction!: (v: ActionState<UpdateRankRequest, Rank>) => void
      vi.mocked(updateRankAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<RankForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      expect(
        screen.getByRole('button', { name: /perbarui pangkat\/golongan/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: initialData })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /perbarui pangkat\/golongan/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation error when name is cleared and submitted', async () => {
      const { user } = render(<RankForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama pangkat\/golongan/i)
      await user.clear(inputEl)
      await clickUpdateSubmit(user)

      expect(screen.getByText('Wajib diisi')).toBeVisible()
    })

    it('should show validation error when shortName is cleared and submitted', async () => {
      const { user } = render(<RankForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/singkatan/i)
      await user.clear(inputEl)
      await clickUpdateSubmit(user)

      expect(screen.getByText('Wajib diisi')).toBeVisible()
    })

    it('should send unchanged type and shortName along with updated name on PUT', async () => {
      vi.mocked(updateRankAction).mockResolvedValueOnce({
        data: {
          ...initialData,
          name: 'Penata (III/c)',
        },
      })

      const { user } = render(<RankForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama pangkat\/golongan/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Penata (III/c)')
      await clickUpdateSubmit(user)

      expect(updateRankAction).toHaveBeenCalledExactlyOnceWith(initialData.id, {
        name: 'Penata (III/c)',
        shortName: initialData.shortName,
        type: initialData.type,
      })
    })

    it('should send updated shortName on PUT', async () => {
      vi.mocked(updateRankAction).mockResolvedValueOnce({
        data: {
          ...initialData,
          shortName: 'Penata III/c',
        },
      })

      const { user } = render(<RankForm initialData={initialData} />)

      const shortNameEl = screen.getByLabelText(/singkatan/i)
      await user.clear(shortNameEl)
      await user.type(shortNameEl, 'Penata III/c')
      await clickUpdateSubmit(user)

      expect(updateRankAction).toHaveBeenCalledExactlyOnceWith(initialData.id, {
        name: initialData.name,
        shortName: 'Penata III/c',
        type: initialData.type,
      })
    })

    it('should show error and success toasts on update', async () => {
      vi.mocked(updateRankAction)
        .mockResolvedValueOnce({
          error: {
            status: 404,
            title: 'Not found',
            detail: 'Resource not found',
          },
        })
        .mockResolvedValueOnce({
          data: {
            ...initialData,
            name: 'Penata (III/c)',
          },
        })

      const { user } = render(<RankForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Not found')).toBeVisible(),
      )
      expect(within(regionEl).getByText('Resource not found')).toBeVisible()

      const inputEl = screen.getByLabelText(/nama pangkat\/golongan/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Penata (III/c)')
      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(
          within(regionEl).getByText('Penata (III/c) berhasil diperbarui'),
        ).toBeVisible(),
      )
    })
  })
})
