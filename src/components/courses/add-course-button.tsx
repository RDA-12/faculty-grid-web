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
import CourseForm from './course-form'

type AddCourseButtonProps = {
  label?: string
}

export default function AddCourseButton({
  label = 'Tambah baru',
}: AddCourseButtonProps) {
  return (
    <Dialog
      onOpenChange={() => {
        toast.dismiss()
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-min" data-testid="AddCourseButton">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tambah Mata Kuliah</DialogTitle>
        </DialogHeader>
        <CourseForm />
      </DialogContent>
    </Dialog>
  )
}
