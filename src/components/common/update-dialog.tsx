'use client'

import { useCallback, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog'

export function useUpdateDialog<T>() {
  const [data, setData] = useState<T | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  const open = useCallback((item: T) => {
    setIsOpen(true)
    setData(item)
  }, [])

  const close = useCallback(() => {
    setIsOpen(false)
    setData(null)
  }, [])

  return { isOpen, open, close, data }
}

export type UpdateDialogController<T> = ReturnType<typeof useUpdateDialog<T>>

type UpdateDialogProps<T> = {
  controller: UpdateDialogController<T>
  title: string
  children: (data: T) => ReactNode
}

/**
 * Generic Dialog for quick-updating an entity
 */
export function UpdateDialog<T>({
  controller,
  title,
  children,
}: UpdateDialogProps<T>) {
  const { data, isOpen, close } = controller

  if (!data) return null

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        toast.dismiss()
        if (!open) {
          close()
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {children(data)}
      </DialogContent>
    </Dialog>
  )
}
