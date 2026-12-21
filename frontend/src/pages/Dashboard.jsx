import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FaPlus, FaEdit, FaTrash, FaEye } from 'react-icons/fa'
import { complaintApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { statusBadge } from '../components/ComplaintCard'
import ConfirmModal from '../components/ConfirmModal'
import { Loading, ErrorState, EmptyState } from '../components/States'

export default function Dashboard() {
  const { user } = useAuth()
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = () => {
    setError('')
    complaintApi.my().then(setItems).catch((e) => setError(e.message))
  }
  useEffect(load, [])

  const handleDelete = async () => {
    setBusy(true)
    try {
      await complaintApi.remove(deleteTarget.id)
      toast.success('Complaint deleted')
      setItems((prev) => prev.filter((c) => c.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBusy(false)
    }
  }

  const counts = {
    total: items?.length || 0,
    pending: items?.filter((c) => c.status === 'Pending').length || 0,
    inProgress: items?.filter((c) => c.status === 'In Progress').length || 0,
    resolved: items?.filter((c) => c.status === 'Resolved').length || 0,
  }

  return (
    <div>
      <div className="text-sm breadcrumbs mb-2">
        <ul><li>Home</li><li>My Dashboard</li></ul>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-3xl font-extrabold">Welcome, {user.name}</h1>
        <Link to="/complaints/new" className="btn btn-primary"><FaPlus /> New Complaint</Link>
      </div>

      <div className="stats stats-vertical sm:stats-horizontal shadow w-full bg-base-100 mb-8">
        <div className="stat"><div className="stat-title">My Complaints</div><div className="stat-value text-primary">{counts.total}</div></div>
        <div className="stat"><div className="stat-title">Pending</div><div className="stat-value text-error">{counts.pending}</div></div>
        <div className="stat"><div className="stat-title">In Progress</div><div className="stat-value text-warning">{counts.inProgress}</div></div>
        <div className="stat"><div className="stat-title">Resolved</div><div className="stat-value text-success">{counts.resolved}</div></div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !items ? (
        <Loading />
      ) : items.length === 0 ? (
        <EmptyState message="You have not reported any problem yet." />
      ) : (
        <div className="overflow-x-auto bg-base-100 rounded-2xl shadow-md">
          <table className="table">
            <thead>
              <tr><th>#</th><th>Title</th><th>Category</th><th>Status</th><th>Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td className="font-semibold">{c.title}</td>
                  <td>{c.category}</td>
                  <td><span className={`badge ${statusBadge(c.status)}`}>{c.status}</span></td>
                  <td>{new Date(c.created_at).toLocaleDateString()}</td>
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
