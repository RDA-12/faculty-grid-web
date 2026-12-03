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
import UserForm from './user-form'

type AddUserButtonProps = {
  label?: string
}

export default function AddUserButton({
  label = 'Tambah baru',
}: AddUserButtonProps) {
  return (
    <Dialog
      onOpenChange={() => {
        toast.dismiss()
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-min" data-testid="AddUserButton">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tambah Pengguna</DialogTitle>
        </DialogHeader>
        <UserForm />
      </DialogContent>
    </Dialog>
  )
}
