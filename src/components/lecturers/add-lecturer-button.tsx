'use client'

import { LecturerType } from '@/lib/lecturers/lecturer.types'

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
  lecturerType?: LecturerType
}

export default function AddLecturerButton({
  label = 'Tambah baru',
  lecturerType = LecturerType.internal,
}: AddLecturerButtonProps) {
  const isGuest = lecturerType === LecturerType.guest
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
          <DialogTitle>
            {isGuest ? 'Tambah Dosen Tamu' : 'Tambah Dosen'}
          </DialogTitle>
        </DialogHeader>
        <LecturerForm lecturerType={lecturerType} />
      </DialogContent>
    </Dialog>
  )
}
