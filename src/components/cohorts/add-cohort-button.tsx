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
import CohortForm from './cohort-form'

type AddCohortButtonProps = {
  label?: string
}

export default function AddCohortButton({
  label = 'Tambah baru',
}: AddCohortButtonProps) {
  return (
    <Dialog
      onOpenChange={() => {
        toast.dismiss()
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-min" data-testid="AddCohortButton">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tambah Angkatan</DialogTitle>
        </DialogHeader>
        <CohortForm />
      </DialogContent>
    </Dialog>
  )
}
