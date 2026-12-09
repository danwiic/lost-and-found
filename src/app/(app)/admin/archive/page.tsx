import type { Metadata } from 'next'
import { AdminItemList, type AdminItemFilters } from '@/components/admin/AdminItemList'
import { PageHeader } from '@/components/layout/PageHeader'
import { RETURNED_ITEM_STATUS_CODES } from '@/lib/format'
import { loadAdminItems } from '@/lib/records'
import { requireAdminSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Returned Items — OSAS' }

function readFilters(raw: Record<string, string | string[] | undefined>): AdminItemFilters {
  const first = (key: string) => {
    const value = raw[key]
    const single = Array.isArray(value) ? value[0] : value
    return (single ?? '').trim()
  }
  const page = Number(first('page'))

  return {
    q: first('q'),
    status: first('status').toUpperCase(),
    page: Number.isFinite(page) && page > 0 ? Math.floor(page) : 1,
  }
}

export default async function AdminReturnedItemsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const admin = await requireAdminSession('/admin/archive')
  const filters = readFilters(await searchParams)
  const { records, total, pageCount } = await loadAdminItems(
    admin,
    'ALL',
    filters,
    RETURNED_ITEM_STATUS_CODES,
  )

  return (
    <div className="page-stack">
      <PageHeader
        title="Returned Items"
        description="Lost and found records OSAS has marked Returned."
      />

      <AdminItemList
        base="/admin/archive"
        type="ALL"
        filters={filters}
        records={records}
        total={total}
        pageCount={pageCount}
        statusCodes={[]}
        emptyState={{
          title: 'No returned items yet.',
          message: 'Lost and found items appear here once they are marked Returned.',
        }}
      />
    </div>
  )
}
