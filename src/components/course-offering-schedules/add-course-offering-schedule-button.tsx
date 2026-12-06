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
import CourseOfferingScheduleForm from './course-offering-schedule-form'

type AddCourseOfferingScheduleButtonProps = {
  label?: string
}

export default function AddCourseOfferingScheduleButton({
  label = 'Tambah baru',
}: AddCourseOfferingScheduleButtonProps) {
  return (
    <Dialog
      onOpenChange={() => {
        toast.dismiss()
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-min" data-testid="AddCourseOfferingScheduleButton">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tambah Jadwal Perkuliahan</DialogTitle>
        </DialogHeader>
        <CourseOfferingScheduleForm />
      </DialogContent>
    </Dialog>
  )
}
