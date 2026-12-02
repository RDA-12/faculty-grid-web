import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
  type UserEvent,
} from '../../../test/rtl-helper'
import { createRoomAction, updateRoomAction } from '@/lib/rooms/rooms.action'
import type { ActionState } from '@/lib/common/types'
import { useQueryResultEffect } from '@/lib/common/use-query-result'
import { RoomType, type Room } from '@/lib/rooms/room.types'
import RoomForm from './room-form'
import type {
  CreateRoomRequest,
  UpdateRoomRequest,
} from '@/lib/rooms/rooms.schema'
import type { Building } from '@/lib/buildings/building.types'
import { useBuilding } from '@/lib/buildings/buildings.hook'

vi.mock('@/lib/rooms/rooms.action', () => ({
  createRoomAction: vi.fn(),
  updateRoomAction: vi.fn(),
}))

const buildings: Building[] = [
  {
    id: 'building-1',
    name: 'Gedung A',
  },
]

vi.mock('@/lib/buildings/buildings.hook', () => ({
  useBuildings: vi.fn().mockReturnValue({
    buildings: {
      data: [
        {
          id: 'building-1',
          name: 'Gedung A',
        },
      ],
      pagination: { page: 1, pageSize: 5, total: 1 },
    },
  }),
  useBuilding: vi.fn().mockReturnValue({
    building: null,
    error: null,
    isLoading: false,
    refresh: vi.fn(),
  }),
}))

describe('RoomForm', () => {
  beforeEach(() => {
    vi.mocked(useBuilding).mockReturnValue({
      building: null,
      error: null,
      isLoading: false,
      refresh: vi.fn(),
    })
  })
  async function clickSubmit(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: /buat ruangan/i }))
  }

  async function selectBuilding(user: UserEvent, buildingName: string) {
    await user.click(screen.getByRole('combobox', { name: 'Pilih gedung' }))
    await user.click(screen.getByRole('option', { name: buildingName }))
  }

  async function inputName(user: UserEvent, name: string) {
    const inputEl = screen.getByLabelText(/nama ruangan/i)
    await user.type(inputEl, name)
    return inputEl
  }

  async function selectRoomType(user: UserEvent, typeName: string) {
    await user.click(screen.getByRole('combobox', { name: /jenis ruangan/i }))
    await user.click(screen.getByRole('option', { name: typeName }))
  }

  describe('Render', () => {
    it('should show all fields with BuildingsCombobox first', () => {
      render(<RoomForm />)

      const buildingEl = screen.getByRole('combobox', {
        name: 'Pilih gedung',
      })
      const nameEl = screen.getByLabelText(/nama ruangan/i)
      const typeEl = screen.getByRole('combobox', {
        name: /jenis ruangan/i,
      })

      expect(buildingEl).toBeVisible()
      expect(nameEl).toBeVisible()
      expect(screen.getByPlaceholderText('Ruang 101')).toBeVisible()
      expect(typeEl).toBeVisible()
      expect(
        screen.getByRole('button', { name: /buat ruangan/i }),
      ).toBeVisible()

      expect(
        buildingEl.compareDocumentPosition(nameEl) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    })

    it('should disable save button and show spinner when pending', async () => {
      let resolveAction!: (v: ActionState<unknown, Room>) => void
      vi.mocked(createRoomAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<RoomForm />)

      await selectBuilding(user, buildings[0].name)
      await inputName(user, 'Ruang 101')
      await selectRoomType(user, 'Ruang Kelas')
      await clickSubmit(user)

      expect(
        screen.getByRole('button', { name: /buat ruangan/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({
          data: {
            id: 'id',
            buildingId: buildings[0].id,
            name: 'Ruang 101',
            type: RoomType.classroom,
          },
        })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /buat ruangan/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation errors when submit with empty form', async () => {
      const { user } = render(<RoomForm />)

      await clickSubmit(user)

      const errorMessages = screen.getAllByText('Wajib diisi')
      expect(errorMessages.length).toBeGreaterThan(0)
      expect(createRoomAction).not.toHaveBeenCalled()
    })

    it('should show error toast when createRoomAction is failed', async () => {
      vi.mocked(createRoomAction).mockResolvedValue({
        error: {
          status: 401,
          title: 'Error title',
          detail: 'Error detail',
        },
      })

      const { user } = render(<RoomForm />)

      await selectBuilding(user, buildings[0].name)
      await inputName(user, 'Ruang 101')
      await selectRoomType(user, 'Ruang Kelas')
      await clickSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Error title')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEl).getByText('Error detail')).toBeVisible(),
      )
    })

    it('should show success toast when createRoomAction is success', async () => {
      vi.mocked(createRoomAction).mockResolvedValue({
        data: {
          id: 'id',
          buildingId: buildings[0].id,
          name: 'Ruang 101',
          type: RoomType.classroom,
        },
      })

      const { user } = render(<RoomForm />)

      await selectBuilding(user, buildings[0].name)
      await inputName(user, 'Ruang 101')
      await selectRoomType(user, 'Ruang Kelas')
      await clickSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Ruang 101 berhasil dibuat'),
        ).toBeVisible(),
      )
    })
  })

  describe('Interactions', () => {
    it('allows inputting room name', async () => {
      const { user } = render(<RoomForm />)

      const nameEl = await inputName(user, 'Lab Komputer')

      expect(nameEl).toHaveValue('Lab Komputer')
    })

    it('should call createRoomAction with correct data', async () => {
      const { user } = render(<RoomForm />)

      await selectBuilding(user, buildings[0].name)
      await inputName(user, 'Lab Komputer')
      await selectRoomType(user, 'Laboratorium')
      await clickSubmit(user)

      const expectedArgs: CreateRoomRequest = {
        buildingId: buildings[0].id,
        name: 'Lab Komputer',
        type: RoomType.lab,
      }
      expect(createRoomAction).toHaveBeenCalledExactlyOnceWith(expectedArgs)
    })
  })

  describe('Update mode', () => {
    const initialData: Room = {
      id: 'room-1',
      buildingId: buildings[0].id,
      name: 'Ruang 101',
      type: RoomType.classroom,
    }

    async function clickUpdateSubmit(user: UserEvent) {
      await user.click(
        screen.getByRole('button', { name: /perbarui ruangan/i }),
      )
    }

    it('should prefill all fields', () => {
      vi.mocked(useBuilding).mockReturnValue({
        building: buildings[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      render(<RoomForm initialData={initialData} />)

      expect(useBuilding).toHaveBeenCalledWith(
        initialData.buildingId,
        expect.objectContaining({ onResult: expect.any(Function) }),
      )
      expect(
        screen.getByRole('combobox', { name: 'Pilih gedung' }),
      ).toHaveValue(buildings[0].name)
      expect(screen.getByLabelText(/nama ruangan/i)).toHaveValue(
        initialData.name,
      )
      expect(screen.getAllByText('Ruang Kelas').length).toBeGreaterThan(0)
      expect(
        screen.getByRole('button', { name: /perbarui ruangan/i }),
      ).toBeVisible()
    })

    it('should disable combobox with spinner and disable save button while loading building', () => {
      vi.mocked(useBuilding).mockReturnValue({
        building: null,
        error: null,
        isLoading: true,
        refresh: vi.fn(),
      })

      render(<RoomForm initialData={initialData} />)

      expect(
        screen.getByRole('combobox', { name: 'Pilih gedung' }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()
      expect(
        screen.getByRole('button', { name: /perbarui ruangan/i }),
      ).toBeDisabled()
    })

    it('should show error toast with retry action when loading building fails', async () => {
      const refreshMock = vi.fn()
      const buildingErrorResult: ActionState<null, Building> = {
        error: {
          status: 500,
          title: 'Internal error',
          detail: 'Failed to load building',
        },
      }
      vi.mocked(useBuilding).mockImplementation((_id, options) => {
        useQueryResultEffect(
          buildingErrorResult,
          false,
          refreshMock,
          options?.onResult,
        )
        return {
          building: null,
          error: buildingErrorResult.error!,
          isLoading: false,
          refresh: refreshMock,
        }
      })

      render(<RoomForm initialData={initialData} />)

      expect(
        screen.getByRole('button', { name: /perbarui ruangan/i }),
      ).toBeDisabled()

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Internal error')).toBeVisible(),
      )
      expect(
        within(regionEl).getByText('Failed to load building'),
      ).toBeVisible()

      fireEvent.click(
        within(regionEl).getByRole('button', { name: /coba lagi/i }),
      )
      expect(refreshMock).toHaveBeenCalledOnce()
    })

    it('should disable save button and show spinner when update is pending', async () => {
      vi.mocked(useBuilding).mockReturnValue({
        building: buildings[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      let resolveAction!: (v: ActionState<UpdateRoomRequest, Room>) => void
      vi.mocked(updateRoomAction).mockImplementation(
        () =>
          new Promise((r) => {
            resolveAction = r
          }),
      )

      const { user } = render(<RoomForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      expect(
        screen.getByRole('button', { name: /perbarui ruangan/i }),
      ).toBeDisabled()
      expect(screen.getByRole('status')).toBeVisible()

      await act(async () => {
        resolveAction({ data: initialData })
      })

      await waitFor(() =>
        expect(
          screen.getByRole('button', { name: /perbarui ruangan/i }),
        ).not.toBeDisabled(),
      )
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('should show validation error when name is cleared and submitted', async () => {
      vi.mocked(useBuilding).mockReturnValue({
        building: buildings[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })

      const { user } = render(<RoomForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama ruangan/i)
      await user.clear(inputEl)
      await clickUpdateSubmit(user)

      expect(screen.getByText('Wajib diisi')).toBeVisible()
      expect(updateRoomAction).not.toHaveBeenCalled()
    })

    it('should call updateRoomAction with id and updated data', async () => {
      vi.mocked(useBuilding).mockReturnValue({
        building: buildings[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateRoomAction).mockResolvedValueOnce({
        data: {
          ...initialData,
          name: 'Lab Komputer',
          type: RoomType.lab,
        },
      })

      const { user } = render(<RoomForm initialData={initialData} />)

      const inputEl = screen.getByLabelText(/nama ruangan/i)
      await user.clear(inputEl)
      await user.type(inputEl, 'Lab Komputer')
      await selectRoomType(user, 'Laboratorium')
      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(updateRoomAction).toHaveBeenCalledExactlyOnceWith(
          initialData.id,
          {
            buildingId: initialData.buildingId,
            name: 'Lab Komputer',
            type: RoomType.lab,
          },
        ),
      )
    })

    it('should show success toast when update succeeds', async () => {
      vi.mocked(useBuilding).mockReturnValue({
        building: buildings[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateRoomAction).mockResolvedValueOnce({
        data: {
          ...initialData,
          name: 'Lab Komputer',
        },
      })

      const { user } = render(<RoomForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      await waitFor(() =>
        expect(
          within(
            screen.getByRole('region', { name: /notifications/i }),
          ).getByText('Lab Komputer berhasil diperbarui'),
        ).toBeVisible(),
      )
    })

    it('should show error toast when update fails', async () => {
      vi.mocked(useBuilding).mockReturnValue({
        building: buildings[0],
        error: null,
        isLoading: false,
        refresh: vi.fn(),
      })
      vi.mocked(updateRoomAction).mockResolvedValueOnce({
        error: {
          status: 500,
          title: 'Update error',
          detail: 'Update error detail',
        },
      })

      const { user } = render(<RoomForm initialData={initialData} />)

      await clickUpdateSubmit(user)

      const regionEl = screen.getByRole('region', { name: /notifications/i })
      await waitFor(() =>
        expect(within(regionEl).getByText('Update error')).toBeVisible(),
      )
      await waitFor(() =>
        expect(within(regionEl).getByText('Update error detail')).toBeVisible(),
      )
    })
  })
})
