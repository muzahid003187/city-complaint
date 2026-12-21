import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FaSearch, FaEdit, FaTrash, FaEye } from 'react-icons/fa'
import { complaintApi } from '../api'
import Pagination from '../components/Pagination'
import ConfirmModal from '../components/ConfirmModal'
import { Loading, ErrorState, EmptyState } from '../components/States'

export default function AdminComplaints() {
  const [filters, setFilters] = useState({ search: '', category: '', status: '', sort: 'newest' })
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    const params = { page, page_size: 10, sort: filters.sort }
    if (filters.search) params.search = filters.search
    if (filters.category) params.category = filters.category
    if (filters.status) params.status = filters.status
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

  const changeStatus = async (complaint, status) => {
    try {
      await complaintApi.setStatus(complaint.id, status)
      toast.success(`Complaint #${complaint.id} marked as ${status}`)
      load()
    } catch (e) {
      toast.error(e.message)
    }
  }

  const handleDelete = async () => {
    setBusy(true)
    try {
      await complaintApi.remove(deleteTarget.id)
      toast.success('Complaint deleted')
      setDeleteTarget(null)
      load()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="text-sm breadcrumbs mb-2">
        <ul><li>Home</li><li>Admin</li><li>Manage Complaints</li></ul>
      </div>
      <h1 className="text-3xl font-extrabold mb-6">Manage Complaints</h1>

      <div className="card bg-base-100 shadow-md mb-6">
        <div className="card-body grid gap-3 md:grid-cols-4">
          <label className="input input-bordered flex items-center gap-2">
            <FaSearch className="opacity-50" />
            <input
              className="grow" placeholder="Search..."
              value={filters.search} onChange={(e) => update('search', e.target.value)}
            />
          </label>
          <select className="select select-bordered" value={filters.category} onChange={(e) => update('category', e.target.value)}>
            <option value="">All Categories</option>
            {['Road', 'Water', 'Electricity', 'Waste', 'Other'].map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="select select-bordered" value={filters.status} onChange={(e) => update('status', e.target.value)}>
            <option value="">All Status</option>
            {['Pending', 'In Progress', 'Resolved'].map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="select select-bordered" value={filters.sort} onChange={(e) => update('sort', e.target.value)}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="priority">Priority</option>
          </select>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <Loading />
      ) : data.items.length === 0 ? (
        <EmptyState message="No complaints found." />
      ) : (
        <>
          <div className="overflow-x-auto bg-base-100 rounded-2xl shadow-md">
            <table className="table">
              <thead>
                <tr><th>#</th><th>Title</th><th>By</th><th>Category</th><th>Priority</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {data.items.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td className="font-semibold max-w-[220px] truncate">{c.title}</td>
                    <td>{c.owner_name || '-'}</td>
                    <td>{c.category}</td>
                    <td>{c.priority}</td>
                    <td>
                      <select
                        className="select select-bordered select-sm"
                        value={c.status}
                        onChange={(e) => changeStatus(c, e.target.value)}
                      >
                        <option>Pending</option>
                        <option>In Progress</option>
                        <option>Resolved</option>
                      </select>
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <Link to={`/complaints/${c.id}`} className="btn btn-ghost btn-xs" title="View"><FaEye /></Link>
                        <Link to={`/complaints/${c.id}/edit`} className="btn btn-ghost btn-xs" title="Edit"><FaEdit /></Link>
                        <button className="btn btn-ghost btn-xs text-error" title="Delete" onClick={() => setDeleteTarget(c)}>
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} totalPages={data.total_pages} onPageChange={setPage} />
        </>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete this complaint?"
        message={`"${deleteTarget?.title}" will be removed permanently.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={busy}
      />
    </div>
  )
}
