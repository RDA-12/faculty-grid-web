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
import BuildingForm from './building-form'

type AddBuildingButtonProps = {
  label?: string
}

export default function AddBuildingButton({
  label = 'Tambah baru',
}: AddBuildingButtonProps) {
  return (
    <Dialog
      onOpenChange={() => {
        toast.dismiss()
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-min" data-testid="AddBuildingButton">
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Gedung</DialogTitle>
        </DialogHeader>
        <BuildingForm />
      </DialogContent>
    </Dialog>
  )
}
