import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (form.name.trim().length < 2) return toast.error('Name must be at least 2 characters')
    if (!form.email.includes('@')) return toast.error('Please enter a valid email')
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
    if (form.password !== form.confirm) return toast.error('Passwords do not match')
    setBusy(true)
    try {
      const user = await register(form.name.trim(), form.email.trim(), form.password)
      toast.success(`Account created. Welcome, ${user.name}!`)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const field = (label, key, type, placeholder) => (
    <label className="form-control">
      <span className="label-text mb-1">{label}</span>
      <input
        type={type} required className="input input-bordered w-full" placeholder={placeholder}
        value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </label>
  )

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="card bg-base-100 shadow-md">
        <form className="card-body" onSubmit={submit}>
          <h1 className="text-2xl font-extrabold text-center">Create Account</h1>
          {field('Full Name', 'name', 'text', 'Your name')}
          {field('Email', 'email', 'email', 'you@example.com')}
          {field('Password', 'password', 'password', 'At least 6 characters')}
          {field('Confirm Password', 'confirm', 'password', 'Type password again')}
          <button className="btn btn-primary w-full mt-3" disabled={busy}>
            {busy ? <span className="loading loading-spinner loading-sm"></span> : 'Sign Up'}
          </button>
          <p className="text-center text-sm mt-2">
            Already have an account? <Link to="/login" className="link link-primary">Login</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
