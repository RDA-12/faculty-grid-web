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
import LecturerForm from './lecturer-form'

type AddLecturerButtonProps = {
  label?: string
}

export default function AddLecturerButton({
  label = 'Tambah baru',
}: AddLecturerButtonProps) {
  return (
    <Dialog
      onOpenChange={() => {
        toast.dismiss()
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-min" data-testid="AddLecturerButton">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tambah Dosen</DialogTitle>
        </DialogHeader>
        <LecturerForm />
      </DialogContent>
    </Dialog>
  )
}
