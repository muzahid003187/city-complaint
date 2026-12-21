import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authApi } from '../api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!email.includes('@')) return toast.error('Please enter a valid email')
    setBusy(true)
    try {
      const data = await authApi.forgotPassword(email.trim())
      toast.success(data.message)
      setSent(true)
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
          <h1 className="text-2xl font-extrabold text-center">Forgot Password</h1>
          <p className="text-sm text-base-content/70 text-center">
            Enter your account email. We will send you a link to reset your password.
          </p>
          {sent ? (
            <div className="alert alert-success">
              <span>If this email is registered, a reset link has been sent. Please check your inbox.</span>
            </div>
          ) : (
            <>
              <label className="form-control">
                <span className="label-text mb-1">Email</span>
                <input
                  type="email" required className="input input-bordered w-full" placeholder="you@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <button className="btn btn-primary w-full mt-2" disabled={busy}>
                {busy ? <span className="loading loading-spinner loading-sm"></span> : 'Send Reset Link'}
              </button>
            </>
          )}
          <p className="text-center text-sm mt-2">
            Remember it now? <Link to="/login" className="link link-primary">Back to login</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
