import { useCallback, useEffect, useState } from 'react'
import { FaSearch } from 'react-icons/fa'
import { adminApi } from '../api'
import Pagination from '../components/Pagination'
import { Loading, ErrorState, EmptyState } from '../components/States'

export default function AdminUsers() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    const params = { page, page_size: 10 }
    if (search) params.search = search
    adminApi
      .users(params)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [search, page])

  useEffect(() => {
    const t = setTimeout(load, 300)
    return () => clearTimeout(t)
  }, [load])

  return (
    <div>
      <div className="text-sm breadcrumbs mb-2">
        <ul><li>Home</li><li>Admin</li><li>Users</li></ul>
      </div>
      <h1 className="text-3xl font-extrabold mb-6">All Users</h1>

      <label className="input input-bordered flex items-center gap-2 max-w-md mb-6 bg-base-100">
        <FaSearch className="opacity-50" />
        <input
          className="grow" placeholder="Search by name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
      </label>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <Loading />
      ) : data.items.length === 0 ? (
        <EmptyState message="No users found." />
      ) : (
        <>
          <div className="overflow-x-auto bg-base-100 rounded-2xl shadow-md">
            <table className="table">
              <thead>
                <tr><th>#</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th></tr>
              </thead>
              <tbody>
                {data.items.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td className="font-semibold">{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-ghost'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>{u.is_active ? 'Active' : 'Inactive'}</td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} totalPages={data.total_pages} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
