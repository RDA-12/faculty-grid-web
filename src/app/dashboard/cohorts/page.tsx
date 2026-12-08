import PageScaffold from '@/components/common/page-scaffold'
import AddCohortButton from '@/components/cohorts/add-cohort-button'

export default function CohortsPage() {
  return (
    <PageScaffold
      title="Angkatan"
      description="Tambah, perbarui, atau hapus data angkatan."
      links={[
        {
          label: 'Dashboard',
          href: '/dashboard',
        },
        {
          label: 'Angkatan',
          href: '/dashboard/cohorts',
        },
      ]}
    >
      <main className="flex-1 flex flex-col gap-4 min-h-0">
        <div className="flex flex-row justify-end shrink-0">
          <AddCohortButton />
        </div>
      </main>
    </PageScaffold>
  )
}
