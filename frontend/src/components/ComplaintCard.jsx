import { Link } from 'react-router-dom'
import { FaMapMarkerAlt, FaCalendarAlt, FaUser } from 'react-icons/fa'

export function statusBadge(status) {
  if (status === 'Resolved') return 'badge-success'
  if (status === 'In Progress') return 'badge-warning'
  return 'badge-error'
}

export function priorityBadge(priority) {
  if (priority === 'High') return 'badge-error badge-outline'
  if (priority === 'Medium') return 'badge-warning badge-outline'
  return 'badge-info badge-outline'
}

export default function ComplaintCard({ complaint }) {
  return (
    <div className="card bg-base-100 shadow-md hover:shadow-xl transition-shadow">
      <div className="card-body">
        <div className="flex flex-wrap gap-2">
          <span className={`badge ${statusBadge(complaint.status)}`}>{complaint.status}</span>
          <span className="badge badge-primary badge-outline">{complaint.category}</span>
          <span className={`badge ${priorityBadge(complaint.priority)}`}>{complaint.priority}</span>
        </div>
        <h3 className="card-title text-lg">{complaint.title}</h3>
        <p className="text-sm text-base-content/70 line-clamp-2">{complaint.description}</p>
        <div className="text-sm text-base-content/60 space-y-1 mt-1">
          <p className="flex items-center gap-2"><FaMapMarkerAlt /> {complaint.location}</p>
          <p className="flex items-center gap-2">
            <FaCalendarAlt /> {new Date(complaint.created_at).toLocaleDateString()}
            {complaint.owner_name && (
              <span className="flex items-center gap-1 ml-3"><FaUser /> {complaint.owner_name}</span>
            )}
          </p>
        </div>
        <div className="card-actions justify-end mt-2">
          <Link to={`/complaints/${complaint.id}`} className="btn btn-primary btn-sm">View Details</Link>
        </div>
      </div>
    </div>
  )
}
