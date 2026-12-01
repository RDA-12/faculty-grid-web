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
import AcademicYearForm from './academic-year-form'

type AddAcademicYearButtonProps = {
  label?: string
}

export default function AddAcademicYearButton({
  label = 'Tambah baru',
}: AddAcademicYearButtonProps) {
  return (
    <Dialog
      onOpenChange={() => {
        toast.dismiss()
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-min" data-testid="AddAcademicYearButton">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Tambah Tahun Akademik</DialogTitle>
        </DialogHeader>
        <AcademicYearForm />
      </DialogContent>
    </Dialog>
  )
}
