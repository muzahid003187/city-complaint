import { Link } from 'react-router-dom'
import { FaCity } from 'react-icons/fa'

export default function Footer() {
  return (
    <footer className="footer footer-center bg-neutral text-neutral-content p-8 mt-16">
      <aside>
        <FaCity className="text-4xl" />
        <p className="font-bold">City Complaint & Service Request Platform</p>
        <p className="text-sm opacity-80">Report city problems. Track them until they are resolved.</p>
        <div className="flex gap-4 text-sm">
          <Link to="/" className="link link-hover">Home</Link>
          <Link to="/complaints" className="link link-hover">Complaints</Link>
          <Link to="/login" className="link link-hover">Login</Link>
        </div>
      </aside>
    </footer>
  )
}
