import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!form.email.includes('@')) return toast.error('Please enter a valid email')
    if (!form.password) return toast.error('Please enter your password')
    setBusy(true)
    try {
      const user = await login(form.email.trim(), form.password)
      toast.success(`Welcome back, ${user.name}!`)
      navigate(location.state?.from || (user.role === 'admin' ? '/admin' : '/dashboard'))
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
          <h1 className="text-2xl font-extrabold text-center">Login</h1>
          <label className="form-control">
            <span className="label-text mb-1">Email</span>
            <input
              type="email" required className="input input-bordered w-full" placeholder="you@example.com"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-1">Password</span>
            <input
              type="password" required className="input input-bordered w-full" placeholder="Your password"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>
          <div className="text-right">
            <Link to="/forgot-password" className="link link-primary text-sm">Forgot password?</Link>
          </div>
          <button className="btn btn-primary w-full mt-2" disabled={busy}>
            {busy ? <span className="loading loading-spinner loading-sm"></span> : 'Login'}
          </button>
          <p className="text-center text-sm mt-2">
            No account yet? <Link to="/signup" className="link link-primary">Sign up</Link>
          </p>
          <div className="alert alert-info text-sm mt-3">
            <span>
              Demo Admin: admin@example.com / Admin@123<br />
              Demo User: user@example.com / User@123
            </span>
          </div>
        </form>
      </div>
    </div>
  )
}
