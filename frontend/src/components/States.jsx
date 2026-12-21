import { FaExclamationTriangle, FaInbox } from 'react-icons/fa'

export function Loading() {
  return (
    <div className="flex flex-col items-center gap-3 py-16">
      <span className="loading loading-spinner loading-lg text-primary"></span>
      <p className="text-base-content/70">Loading...</p>
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="alert alert-error max-w-xl mx-auto my-10">
      <FaExclamationTriangle />
      <span>{message}</span>
      {onRetry && (
        <button className="btn btn-sm" onClick={onRetry}>Try Again</button>
      )}
    </div>
  )
}

export function EmptyState({ message = 'Nothing found here yet.' }) {
  return (
    <div className="flex flex-col items-center gap-2 py-16 text-base-content/60">
      <FaInbox className="text-5xl" />
      <p>{message}</p>
    </div>
  )
}
