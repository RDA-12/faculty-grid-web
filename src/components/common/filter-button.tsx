'use client'

import type { ReactNode } from 'react'
import { Funnel } from 'lucide-react'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog'

type FilterButtonProps = {
  activeFilterCount: number
  title?: string
  description?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
}

/**
 * Shared filter trigger button with active filter count badge and dialog scaffold.
 */
export function FilterButton({
  activeFilterCount,
  title = 'Filter',
  description,
  open,
  onOpenChange,
  children,
}: FilterButtonProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="relative"
          data-testid="FilterButton"
        >
          <Funnel aria-hidden="true" />
          <span className="sr-only">Filter</span>
          {activeFilterCount > 0 && (
            <Badge className="absolute -top-1.5 -right-1.5 min-w-5 px-1 tabular-nums">
              {activeFilterCount}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}
