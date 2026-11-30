'use client'

import { createColumnHelper } from '@tanstack/react-table'
import type { Building } from '@/lib/buildings/building.types'
import RowActions from '../common/row-actions'
import { useDeleteBuilding } from '@/lib/buildings/buildings.hook'
import { toast } from 'sonner'
import { useRef } from 'react'
import { DeleteDialog, useDeleteDialog } from '../common/delete-dialog'
import { UpdateDialog, useUpdateDialog } from '../common/update-dialog'
import { DataTable, type DefaultTableFeatures } from '../common/data-table'
import BuildingForm from './building-form'

const columnHelper = createColumnHelper<DefaultTableFeatures, Building>()

const createColumns = ({
  isDeleting,
  onQuickUpdateClicked,
  onDeleteClicked,
}: {
  isDeleting: (building: Building) => boolean
  onQuickUpdateClicked?: (building: Building) => void
  onDeleteClicked?: (building: Building) => void
}) =>
  columnHelper.columns([
    columnHelper.display({
      id: 'number',
      header: '#',
      cell: ({ row }) => {
        const displayIndex = row.getDisplayIndex()
        return displayIndex === -1 ? '' : displayIndex + 1
      },
    }),
    columnHelper.accessor('name', {
      id: 'name',
      header: 'Nama Gedung',
    }),
    columnHelper.display({
      id: 'actions',
      cell: ({ row }) => (
        <RowActions
          label={row.original.name}
          detailHref={`/dashboard/buildings/${row.original.id}`}
          isDeleting={isDeleting(row.original)}
          onQuickUpdateClicked={() => {
            if (onQuickUpdateClicked) {
              onQuickUpdateClicked(row.original)
            }
          }}
          onDeleteClicked={() => {
            if (onDeleteClicked) {
              onDeleteClicked(row.original)
            }
          }}
        />
      ),
    }),
  ])

type BuildingsTableProps = {
  buildings: Building[]
}

export default function BuildingsTable({ buildings }: BuildingsTableProps) {
  // Track building id to its loading toast id
  const pendingDeletionRecord = useRef<Record<string, string | number>>({})
  const { deleteBuilding, pendingDeletion } = useDeleteBuilding(
    (building, data) => {
      const loadingToastId = pendingDeletionRecord.current[building.id]
      toast.dismiss(loadingToastId)
      if (data.data) {
        toast.success(`${building.name} berhasil dihapus`)
      }
      if (data.error) {
        toast.error(data.error.title, { description: data.error.detail })
      }
    },
  )

  const buildingDeleteDialogController = useDeleteDialog<Building>({
    onDeleted(building) {
      const toastId = toast.loading(`Menghapus ${building.name}...`)
      pendingDeletionRecord.current[building.id] = toastId
      deleteBuilding(building)
    },
  })

  const buildingUpdateDialogController = useUpdateDialog<Building>()

  const columns = createColumns({
    isDeleting: (building) => pendingDeletion.includes(building),
    onQuickUpdateClicked: (building) => {
      buildingUpdateDialogController.open(building)
    },
    onDeleteClicked: (building) => {
      buildingDeleteDialogController.open(building)
    },
  })

  return (
    <>
      <DataTable
        columns={columns}
        data={buildings}
        emptyMessage="Belum ada gedung yang ditambahkan"
        testId="BuildingsTable"
      />

      <UpdateDialog
        controller={buildingUpdateDialogController}
        title="Perbarui Gedung"
      >
        {(building) => <BuildingForm initialData={building} />}
      </UpdateDialog>

      <DeleteDialog
        controller={buildingDeleteDialogController}
        accessKey="name"
        entityName="gedung"
      />
    </>
  )
}
