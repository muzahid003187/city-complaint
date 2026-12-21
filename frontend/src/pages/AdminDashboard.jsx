import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaBullhorn, FaUsers, FaClock, FaTools, FaCheckCircle } from 'react-icons/fa'
import { adminApi, complaintApi } from '../api'
import { statusBadge } from '../components/ComplaintCard'
import { Loading, ErrorState, EmptyState } from '../components/States'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [latest, setLatest] = useState([])
  const [error, setError] = useState('')

  const load = () => {
    setError('')
    Promise.all([adminApi.stats(), complaintApi.list({ page: 1, page_size: 5, sort: 'newest' })])
      .then(([s, list]) => {
        setStats(s)
        setLatest(list.items)
      })
      .catch((e) => setError(e.message))
  }
  useEffect(load, [])

  if (error) return <ErrorState message={error} onRetry={load} />
  if (!stats) return <Loading />

  const cards = [
    ['Total Complaints', stats.total_complaints, <FaBullhorn />, 'text-primary'],
    ['Pending', stats.pending, <FaClock />, 'text-error'],
    ['In Progress', stats.in_progress, <FaTools />, 'text-warning'],
    ['Resolved', stats.resolved, <FaCheckCircle />, 'text-success'],
    ['Total Users', stats.total_users, <FaUsers />, 'text-secondary'],
  ]

  return (
    <div>
      <div className="text-sm breadcrumbs mb-2">
        <ul><li>Home</li><li>Admin Dashboard</li></ul>
      </div>
      <h1 className="text-3xl font-extrabold mb-6">Admin Dashboard</h1>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5 mb-8">
        {cards.map(([label, value, icon, color]) => (
          <div key={label} className="card bg-base-100 shadow-md">
            <div className="card-body items-center text-center">
              <span className={`text-3xl ${color}`}>{icon}</span>
              <p className="text-3xl font-extrabold">{value}</p>
              <p className="text-sm text-base-content/60">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="card bg-base-100 shadow-md">
          <div className="card-body">
            <h2 className="card-title">Complaints by Category</h2>
            {Object.entries(stats.by_category).length === 0 ? (
              <p className="text-base-content/60">No data yet.</p>
            ) : (
              Object.entries(stats.by_category).map(([category, count]) => (
                <div key={category} className="flex justify-between border-b border-base-200 py-2">
                  <span>{category}</span>
                  <span className="badge badge-primary">{count}</span>
                </div>
              ))
            )}
            <div className="card-actions mt-4">
              <Link to="/admin/complaints" className="btn btn-primary btn-sm">Manage Complaints</Link>
              <Link to="/admin/users" className="btn btn-outline btn-sm">View Users</Link>
            </div>
          </div>
        </div>

        <div className="card bg-base-100 shadow-md lg:col-span-2">
          <div className="card-body">
            <h2 className="card-title">Latest Complaints</h2>
            {latest.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead><tr><th>Title</th><th>Category</th><th>Status</th><th></th></tr></thead>
                  <tbody>
                    {latest.map((c) => (
                      <tr key={c.id}>
                        <td className="font-semibold">{c.title}</td>
                        <td>{c.category}</td>
                        <td><span className={`badge ${statusBadge(c.status)}`}>{c.status}</span></td>
                        <td><Link to={`/complaints/${c.id}`} className="btn btn-ghost btn-xs text-primary">View</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
