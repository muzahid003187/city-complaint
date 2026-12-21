import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FaMapMarkerAlt, FaCalendarAlt, FaUser, FaEdit, FaTrash } from 'react-icons/fa'
import { complaintApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { statusBadge, priorityBadge } from '../components/ComplaintCard'
import ConfirmModal from '../components/ConfirmModal'
import { Loading, ErrorState } from '../components/States'

export default function ComplaintDetails() {
  const { id } = useParams()
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [complaint, setComplaint] = useState(null)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = () => {
    setError('')
    complaintApi.get(id).then(setComplaint).catch((e) => setError(e.message))
  }
  useEffect(load, [id])

  if (error) return <ErrorState message={error} onRetry={load} />
  if (!complaint) return <Loading />

  const canManage = user && (isAdmin || user.id === complaint.created_by)

  const handleDelete = async () => {
    setBusy(true)
    try {
      await complaintApi.remove(complaint.id)
      toast.success('Complaint deleted')
      navigate('/complaints')
    } catch (e) {
      toast.error(e.message)
      setBusy(false)
      setConfirmOpen(false)
    }
  }

  const changeStatus = async (status) => {
    try {
      const updated = await complaintApi.setStatus(complaint.id, status)
      setComplaint(updated)
      toast.success(`Status changed to ${status}`)
    } catch (e) {
      toast.error(e.message)
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-sm breadcrumbs mb-2">
        <ul>
          <li><Link to="/">Home</Link></li>
          <li><Link to="/complaints">Complaints</Link></li>
          <li>#{complaint.id}</li>
        </ul>
      </div>

      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <div className="flex flex-wrap gap-2">
            <span className={`badge ${statusBadge(complaint.status)}`}>{complaint.status}</span>
            <span className="badge badge-primary badge-outline">{complaint.category}</span>
            <span className={`badge ${priorityBadge(complaint.priority)}`}>{complaint.priority} Priority</span>
          </div>
          <h1 className="text-3xl font-extrabold mt-2">{complaint.title}</h1>
          <div className="flex flex-wrap gap-5 text-sm text-base-content/60 mt-1">
            <span className="flex items-center gap-2"><FaMapMarkerAlt /> {complaint.location}</span>
            <span className="flex items-center gap-2">
              <FaCalendarAlt /> {new Date(complaint.created_at).toLocaleString()}
            </span>
            {complaint.owner_name && (
              <span className="flex items-center gap-2"><FaUser /> {complaint.owner_name}</span>
            )}
          </div>
          <div className="divider"></div>
          <p className="whitespace-pre-line leading-relaxed">{complaint.description}</p>

          {isAdmin && (
            <div className="mt-6">
              <label className="label"><span className="label-text font-bold">Admin: Change Status</span></label>
              <select
                className="select select-bordered w-full max-w-xs"
                value={complaint.status}
                onChange={(e) => changeStatus(e.target.value)}
              >
                <option>Pending</option>
                <option>In Progress</option>
                <option>Resolved</option>
              </select>
            </div>
          )}

          {canManage && (
            <div className="card-actions justify-end mt-6">
              <Link to={`/complaints/${complaint.id}/edit`} className="btn btn-outline btn-primary">
                <FaEdit /> Edit
              </Link>
              <button className="btn btn-outline btn-error" onClick={() => setConfirmOpen(true)}>
                <FaTrash /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Delete this complaint?"
        message="This cannot be undone. The complaint will be removed permanently."
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
        busy={busy}
      />
    </div>
  )
}
