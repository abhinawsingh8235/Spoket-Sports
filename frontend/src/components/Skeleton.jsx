export default function Skeleton({ className = 'h-6 w-full' }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-gray-200 ${className}`}
    />
  )
}

export function PageSkeleton() {
  return (
    <div className="space-y-4 py-4" aria-label="Loading page">
      <Skeleton className="h-40 w-full rounded-2xl" />
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl hidden md:block" />
      </div>
    </div>
  )
}
