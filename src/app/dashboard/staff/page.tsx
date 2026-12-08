import PageScaffold from '@/components/common/page-scaffold'
import AddStaffButton from '@/components/staff/add-staff-button'

export default function StaffPage() {
  return (
    <PageScaffold
      title="Tenaga Kependidikan"
      description="Tambah, perbarui, atau hapus data tenaga kependidikan."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Tenaga Kependidikan',
          href: '/dashboard/staff',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <div className="flex flex-row justify-end shrink-0">
          <AddStaffButton />
        </div>
      </main>
    </PageScaffold>
  )
}
