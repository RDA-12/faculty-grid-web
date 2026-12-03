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
import TermForm from './term-form'

type AddTermButtonProps = {
  label?: string
}

export default function AddTermButton({
  label = 'Tambah baru',
}: AddTermButtonProps) {
  return (
    <Dialog
      onOpenChange={() => {
        toast.dismiss()
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-min" data-testid="AddTermButton">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Semester</DialogTitle>
        </DialogHeader>
        <TermForm />
      </DialogContent>
    </Dialog>
  )
}
