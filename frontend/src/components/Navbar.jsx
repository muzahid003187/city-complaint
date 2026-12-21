import { Link, NavLink, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FaCity, FaSignOutAlt, FaBars } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  const linkClass = ({ isActive }) =>
    `btn btn-ghost btn-sm ${isActive ? 'text-primary font-bold' : ''}`

  const links = (
    <>
      <NavLink to="/" className={linkClass}>Home</NavLink>
      <NavLink to="/complaints" className={linkClass}>Complaints</NavLink>
      {user && !isAdmin && <NavLink to="/dashboard" className={linkClass}>My Dashboard</NavLink>}
      {isAdmin && <NavLink to="/admin" className={linkClass}>Admin Dashboard</NavLink>}
      {isAdmin && <NavLink to="/admin/complaints" className={linkClass}>Manage Complaints</NavLink>}
      {isAdmin && <NavLink to="/admin/users" className={linkClass}>Users</NavLink>}
    </>
  )

  return (
    <div className="navbar bg-base-100 shadow-sm sticky top-0 z-40 px-4 lg:px-10">
      <div className="navbar-start">
        <div className="dropdown lg:hidden">
          <div tabIndex={0} role="button" className="btn btn-ghost btn-circle">
            <FaBars />
          </div>
          <ul tabIndex={0} className="menu menu-sm dropdown-content bg-base-100 rounded-box z-50 mt-3 w-56 p-2 shadow">
            {links}
          </ul>
        </div>
        <Link to="/" className="flex items-center gap-2 text-lg font-extrabold text-primary">
          <FaCity className="text-2xl" /> City Complaint
        </Link>
      </div>
      <div className="navbar-center hidden lg:flex gap-1">{links}</div>
      <div className="navbar-end gap-2">
        {user ? (
          <>
            <span className="hidden sm:inline text-sm">
              {user.name} <span className="badge badge-primary badge-sm">{user.role}</span>
            </span>
            <button onClick={handleLogout} className="btn btn-outline btn-error btn-sm">
              <FaSignOutAlt /> Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
            <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
          </>
        )}
      </div>
    </div>
  )
}
