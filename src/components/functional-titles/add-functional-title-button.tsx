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
import FunctionalTitleForm from './functional-title-form'

type AddFunctionalTitleButtonProps = {
  label?: string
}

export default function AddFunctionalTitleButton({
  label = 'Tambah baru',
}: AddFunctionalTitleButtonProps) {
  return (
    <Dialog
      onOpenChange={() => {
        toast.dismiss()
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-min" data-testid="AddFunctionalTitleButton">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Jabatan Fungsional</DialogTitle>
        </DialogHeader>
        <FunctionalTitleForm />
      </DialogContent>
    </Dialog>
  )
}
