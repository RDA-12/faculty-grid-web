'use client'

import { toast } from 'sonner'
import { Button } from '../ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog'
import StaffForm from './staff-form'

type AddStaffButtonProps = {
  label?: string
}

export default function AddStaffButton({
  label = 'Tambah baru',
}: AddStaffButtonProps) {
  return (
    <Dialog
      onOpenChange={() => {
        toast.dismiss()
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-min" data-testid="AddStaffButton">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tambah Tenaga Kependidikan</DialogTitle>
        </DialogHeader>
        <StaffForm />
      </DialogContent>
    </Dialog>
  )
}
