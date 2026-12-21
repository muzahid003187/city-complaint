import { useCallback, useEffect, useState } from 'react'
import { FaSearch } from 'react-icons/fa'
import { complaintApi } from '../api'
import ComplaintCard from '../components/ComplaintCard'
import Pagination from '../components/Pagination'
import { Loading, ErrorState, EmptyState } from '../components/States'

const CATEGORIES = ['Road', 'Water', 'Electricity', 'Waste', 'Other']
const STATUSES = ['Pending', 'In Progress', 'Resolved']

export default function Complaints() {
  const [filters, setFilters] = useState({
    search: '', category: '', status: '', priority: '', sort: 'newest', page_size: 9,
  })
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    const params = { page, page_size: filters.page_size, sort: filters.sort }
    if (filters.search) params.search = filters.search
    if (filters.category) params.category = filters.category
    if (filters.status) params.status = filters.status
    if (filters.priority) params.priority = filters.priority
    complaintApi
      .list(params)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [filters, page])

  useEffect(() => {
    const t = setTimeout(load, 300)
    return () => clearTimeout(t)
  }, [load])

  const update = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }))
    setPage(1)
  }

  return (
    <div>
      <div className="text-sm breadcrumbs mb-2">
        <ul><li>Home</li><li>Complaints</li></ul>
      </div>
      <h1 className="text-3xl font-extrabold mb-6">All Complaints</h1>

      <div className="card bg-base-100 shadow-md mb-8">
        <div className="card-body grid gap-3 md:grid-cols-3 lg:grid-cols-6">
          <label className="input input-bordered flex items-center gap-2 lg:col-span-2">
            <FaSearch className="opacity-50" />
            <input
              className="grow"
              placeholder="Search title, location or ID..."
              value={filters.search}
              onChange={(e) => update('search', e.target.value)}
            />
          </label>
          <select className="select select-bordered" value={filters.category} onChange={(e) => update('category', e.target.value)}>
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="select select-bordered" value={filters.status} onChange={(e) => update('status', e.target.value)}>
            <option value="">All Status</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="select select-bordered" value={filters.sort} onChange={(e) => update('sort', e.target.value)}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title_asc">Title A–Z</option>
            <option value="title_desc">Title Z–A</option>
            <option value="priority">Priority</option>
          </select>
          <select
            className="select select-bordered"
            value={filters.page_size}
            onChange={(e) => update('page_size', Number(e.target.value))}
          >
            <option value={6}>6 per page</option>
            <option value={9}>9 per page</option>
            <option value={12}>12 per page</option>
          </select>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <Loading />
      ) : data.items.length === 0 ? (
        <EmptyState message="No complaints match your search. Try different filters." />
      ) : (
        <>
          <p className="text-sm text-base-content/60 mb-4">
            Showing {data.items.length} of {data.total} complaints
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((c) => <ComplaintCard key={c.id} complaint={c} />)}
          </div>
          <Pagination page={data.page} totalPages={data.total_pages} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
