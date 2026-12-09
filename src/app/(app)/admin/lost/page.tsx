import type { Metadata } from 'next'
import Link from 'next/link'
import { AdminItemList, type AdminItemFilters } from '@/components/admin/AdminItemList'
import { PageHeader } from '@/components/layout/PageHeader'
import { buttonClass } from '@/components/ui/Button'
import { NON_RETURNED_ITEM_STATUS_CODES } from '@/lib/format'
import { loadAdminItems } from '@/lib/records'
import { requireAdminSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Lost Items — OSAS' }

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

/** OSAS: lost reports not yet recorded as returned to their owners. */
export default async function AdminLostPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const admin = await requireAdminSession('/admin/lost')

  const filters = readFilters(await searchParams)
  const { records, total, pageCount } = await loadAdminItems(
    admin,
    'LOST',
    filters,
    NON_RETURNED_ITEM_STATUS_CODES,
  )

  return (
    <div className="page-stack">
      <PageHeader
        title="Lost Items"
        description="Lost reports not yet recorded as returned to their owners."
        action={
          <Link
            href="/admin/archive"
            className={buttonClass({ variant: 'secondary', size: 'sm' })}
          >
            View archive
          </Link>
        }
      />

      <AdminItemList
        base="/admin/lost"
        type="LOST"
        filters={filters}
        records={records}
        total={total}
        pageCount={pageCount}
        statusCodes={NON_RETURNED_ITEM_STATUS_CODES}
        emptyState={{
          title: 'No lost reports to show.',
          message: 'Lost items marked Returned appear in the archive.',
        }}
      />
    </div>
  )
}
