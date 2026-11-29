import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, render, renderHook, screen } from '../../../test/rtl-helper'
import {
  UpdateDialog,
  useUpdateDialog,
  type UpdateDialogController,
} from './update-dialog'

type SampleEntity = {
  id: string
  name: string
}

describe('useUpdateDialog', () => {
  const item: SampleEntity = {
    id: 'id',
    name: 'Fakultas Teknik',
  }

  it('should set data and isOpen when open is called', () => {
    const { result } = renderHook(() => useUpdateDialog<SampleEntity>())

    act(() => {
      result.current.open(item)
    })

    expect(result.current.isOpen).toBeTruthy()
    expect(result.current.data).toStrictEqual(item)
  })

  it('should set data to null and isOpen to false when close is called', () => {
    const { result } = renderHook(() => useUpdateDialog<SampleEntity>())

    act(() => {
      result.current.open(item)
    })

    expect(result.current.isOpen).toBeTruthy()
    expect(result.current.data).toStrictEqual(item)

    act(() => {
      result.current.close()
    })

    expect(result.current.isOpen).toBeFalsy()
    expect(result.current.data).toBeNull()
  })
})

describe('UpdateDialog', () => {
  const item: SampleEntity = {
    id: 'id',
    name: 'Fakultas Teknik',
  }

  const controller: UpdateDialogController<SampleEntity> = {
    isOpen: true,
    open: vi.fn(),
    close: vi.fn(),
    data: item,
  }

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('Render', () => {
    it('should show title and children when open with data', () => {
      render(
        <UpdateDialog controller={controller} title="Perbarui Fakultas">
          {(d) => <div>Form {d.name}</div>}
        </UpdateDialog>,
      )

      expect(screen.getByRole('dialog')).toBeVisible()
      expect(
        screen.getByRole('heading', { level: 2, name: 'Perbarui Fakultas' }),
      ).toBeVisible()
      expect(screen.getByText(`Form ${item.name}`)).toBeVisible()
    })

    it('should not render dialog when closed', () => {
      render(
        <UpdateDialog
          controller={{ ...controller, isOpen: false }}
          title="Perbarui Fakultas"
        >
          {(d) => <div>Form {d.name}</div>}
        </UpdateDialog>,
      )

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('should not render dialog when data is null', () => {
      render(
        <UpdateDialog
          controller={{ ...controller, data: null }}
          title="Perbarui Fakultas"
        >
          {(d) => <div>Form {d.name}</div>}
        </UpdateDialog>,
      )

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  describe('Interactions', () => {
    it('should call close on controller when dialog is closed', async () => {
      const { user } = render(
        <UpdateDialog controller={controller} title="Perbarui Fakultas">
          {(d) => <div>Form {d.name}</div>}
        </UpdateDialog>,
      )

      expect(screen.getByRole('dialog')).toBeVisible()
      await user.click(screen.getByRole('button', { name: /close/i }))
      expect(controller.close).toHaveBeenCalledOnce()
    })
  })
})
