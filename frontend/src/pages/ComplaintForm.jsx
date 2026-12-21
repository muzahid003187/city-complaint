import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { complaintApi } from '../api'
import { Loading, ErrorState } from '../components/States'

const CATEGORIES = ['Road', 'Water', 'Electricity', 'Waste', 'Other']
const PRIORITIES = ['Low', 'Medium', 'High']

export default function ComplaintForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', description: '', category: 'Road', location: '', priority: 'Medium',
  })
  const [loading, setLoading] = useState(isEdit)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    complaintApi
      .get(id)
      .then((c) =>
        setForm({
          title: c.title, description: c.description, category: c.category,
          location: c.location, priority: c.priority,
        })
      )
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  const submit = async (e) => {
    e.preventDefault()
    if (form.title.trim().length < 5) return toast.error('Title must be at least 5 characters')
    if (form.description.trim().length < 10) return toast.error('Description must be at least 10 characters')
    if (form.location.trim().length < 2) return toast.error('Please enter the location')
    setBusy(true)
    try {
      if (isEdit) {
        await complaintApi.update(id, form)
        toast.success('Complaint updated successfully')
        navigate(`/complaints/${id}`)
      } else {
        const created = await complaintApi.create(form)
        toast.success('Complaint submitted successfully')
        navigate(`/complaints/${created.id}`)
      }
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Loading />
  if (error) return <ErrorState message={error} />

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-sm breadcrumbs mb-2">
        <ul>
          <li><Link to="/">Home</Link></li>
          <li><Link to="/complaints">Complaints</Link></li>
          <li>{isEdit ? 'Edit' : 'New'}</li>
        </ul>
      </div>
      <div className="card bg-base-100 shadow-md">
        <form className="card-body" onSubmit={submit}>
          <h1 className="text-2xl font-extrabold">{isEdit ? 'Edit Complaint' : 'Report a Problem'}</h1>

          <label className="form-control">
            <span className="label-text mb-1">Title *</span>
            <input
              required className="input input-bordered w-full" placeholder="e.g. Broken road near the market"
              value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label-text mb-1">Category *</span>
              <select
                className="select select-bordered w-full" value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="form-control">
              <span className="label-text mb-1">Priority *</span>
              <select
                className="select select-bordered w-full" value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
          </div>

          <label className="form-control">
            <span className="label-text mb-1">Location *</span>
            <input
              required className="input input-bordered w-full" placeholder="e.g. Lane 5, Mirpur, Dhaka"
              value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </label>

          <label className="form-control">
            <span className="label-text mb-1">Description *</span>
            <textarea
              required rows={5} className="textarea textarea-bordered w-full"
              placeholder="Describe the problem in detail..."
              value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>

          <div className="card-actions justify-end mt-3">
            <Link to="/complaints" className="btn btn-ghost">Cancel</Link>
            <button className="btn btn-primary" disabled={busy}>
              {busy ? <span className="loading loading-spinner loading-sm"></span> : isEdit ? 'Save Changes' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
