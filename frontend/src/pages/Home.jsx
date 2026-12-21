import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaBullhorn, FaSearch, FaCheckCircle, FaClock, FaTools } from 'react-icons/fa'
import { complaintApi } from '../api'
import ComplaintCard from '../components/ComplaintCard'
import { Loading, ErrorState, EmptyState } from '../components/States'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const load = () => {
    setError('')
    complaintApi
      .list({ page: 1, page_size: 50, sort: 'newest' })
      .then(setData)
      .catch((e) => setError(e.message))
  }
  useEffect(load, [])

  const items = data?.items || []
  const counts = {
    total: data?.total || 0,
    pending: items.filter((c) => c.status === 'Pending').length,
    inProgress: items.filter((c) => c.status === 'In Progress').length,
    resolved: items.filter((c) => c.status === 'Resolved').length,
  }

  return (
    <div>
      <section className="hero bg-gradient-to-r from-blue-700 to-teal-600 text-white rounded-3xl px-6 py-14">
        <div className="hero-content text-center">
          <div className="max-w-2xl">
            <h1 className="text-4xl lg:text-5xl font-extrabold">Your City, Your Voice</h1>
            <p className="py-5 text-white/90">
              Report road, water, electricity and waste problems in your area.
              Track your complaint until the city resolves it.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to={user ? '/complaints/new' : '/signup'} className="btn btn-accent">
                <FaBullhorn /> Report a Problem
              </Link>
              <Link to="/complaints" className="btn btn-outline text-white border-white hover:bg-white hover:text-blue-700">
                <FaSearch /> Browse Complaints
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="stats stats-vertical sm:stats-horizontal shadow w-full mt-8 bg-base-100">
        <div className="stat">
          <div className="stat-figure text-primary"><FaBullhorn className="text-3xl" /></div>
          <div className="stat-title">Total Complaints</div>
          <div className="stat-value text-primary">{counts.total}</div>
        </div>
        <div className="stat">
          <div className="stat-figure text-error"><FaClock className="text-3xl" /></div>
          <div className="stat-title">Pending</div>
          <div className="stat-value text-error">{counts.pending}</div>
        </div>
        <div className="stat">
          <div className="stat-figure text-warning"><FaTools className="text-3xl" /></div>
          <div className="stat-title">In Progress</div>
          <div className="stat-value text-warning">{counts.inProgress}</div>
        </div>
        <div className="stat">
          <div className="stat-figure text-success"><FaCheckCircle className="text-3xl" /></div>
          <div className="stat-title">Resolved</div>
          <div className="stat-value text-success">{counts.resolved}</div>
        </div>
      </section>

      <section className="mt-12">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold">Latest Complaints</h2>
          <Link to="/complaints" className="btn btn-ghost btn-sm text-primary">See All →</Link>
        </div>
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : !data ? (
          <Loading />
        ) : items.length === 0 ? (
          <EmptyState message="No complaints yet. Be the first to report a problem." />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.slice(0, 6).map((c) => (
              <ComplaintCard key={c.id} complaint={c} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-5 md:grid-cols-3 mt-14">
        {[
          ['1. Report', 'Create an account and describe the problem with its location.'],
          ['2. Track', 'Watch the status change from Pending to In Progress.'],
          ['3. Resolved', 'The city fixes the problem and marks it Resolved.'],
        ].map(([title, text]) => (
          <div key={title} className="card bg-base-100 shadow-md">
            <div className="card-body">
              <h3 className="card-title text-primary">{title}</h3>
              <p className="text-base-content/70">{text}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
