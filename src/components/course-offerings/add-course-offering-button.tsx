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
import CourseOfferingForm from './course-offering-form'

type AddCourseOfferingButtonProps = {
  label?: string
}

export default function AddCourseOfferingButton({
  label = 'Tambah baru',
}: AddCourseOfferingButtonProps) {
  return (
    <Dialog
      onOpenChange={() => {
        toast.dismiss()
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-min" data-testid="AddCourseOfferingButton">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Kelas Perkuliahan</DialogTitle>
        </DialogHeader>
        <CourseOfferingForm />
      </DialogContent>
    </Dialog>
  )
}
