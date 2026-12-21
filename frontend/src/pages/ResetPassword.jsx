import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authApi } from '../api'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = params.get('token') || ''
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!token) return toast.error('Reset token is missing. Please use the link from your email.')
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
    if (form.password !== form.confirm) return toast.error('Passwords do not match')
    setBusy(true)
    try {
      const data = await authApi.resetPassword(token, form.password)
      toast.success(data.message)
      navigate('/login')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="card bg-base-100 shadow-md">
        <form className="card-body" onSubmit={submit}>
          <h1 className="text-2xl font-extrabold text-center">Reset Password</h1>
          <label className="form-control">
            <span className="label-text mb-1">New Password</span>
            <input
              type="password" required className="input input-bordered w-full" placeholder="At least 6 characters"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1">Confirm New Password</span>
            <input
              type="password" required className="input input-bordered w-full" placeholder="Type password again"
              value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            />
          </label>
          <button className="btn btn-primary w-full mt-2" disabled={busy}>
            {busy ? <span className="loading loading-spinner loading-sm"></span> : 'Reset Password'}
          </button>
          <p className="text-center text-sm mt-2">
            <Link to="/login" className="link link-primary">Back to login</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
