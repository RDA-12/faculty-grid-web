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
import TitleForm from './title-form'

type AddTitleButtonProps = {
  label?: string
}

export default function AddTitleButton({
  label = 'Tambah baru',
}: AddTitleButtonProps) {
  return (
    <Dialog
      onOpenChange={() => {
        toast.dismiss()
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-min" data-testid="AddTitleButton">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Jabatan Struktural</DialogTitle>
        </DialogHeader>
        <TitleForm />
      </DialogContent>
    </Dialog>
  )
}
