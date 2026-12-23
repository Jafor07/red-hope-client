/**
 * Loading skeleton shaped like the request table, used while a list of
 * donation requests is being fetched.
 */
export default function RequestListSkeleton({
  rows = 4,
  label = "Loading donation requests",
}) {
  return (
    <div role="status" aria-live="polite" className="p-4 sm:p-5">
      <span className="sr-only">{label}...</span>
      <div className="space-y-4" aria-hidden="true">
        <div className="flex items-center gap-3 border-b border-base-300 pb-3">
          <div className="skeleton h-3 w-24 rounded-field" />
          <div className="skeleton h-3 w-20 rounded-field" />
          <div className="skeleton hidden h-3 w-20 rounded-field sm:block" />
          <div className="skeleton h-3 w-20 rounded-field" />
          <div className="skeleton ml-auto h-3 w-16 rounded-field" />
        </div>
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="flex flex-wrap items-center gap-x-5 gap-y-2.5 sm:flex-nowrap"
          >
            <div className="w-36 space-y-1.5">
              <div className="skeleton h-3.5 w-28 rounded-field" />
              <div className="skeleton h-2.5 w-36 rounded-field" />
            </div>
            <div className="w-24 space-y-1.5">
              <div className="skeleton h-3 w-16 rounded-field" />
              <div className="skeleton h-2.5 w-20 rounded-field" />
            </div>
            <div className="skeleton h-3 w-20 rounded-field" />
            <div className="skeleton h-3 w-14 rounded-field" />
            <div className="skeleton h-5 w-24 rounded-full" />
            <div className="ml-auto flex gap-2">
              <div className="skeleton h-6 w-12 rounded-field" />
              <div className="skeleton h-6 w-12 rounded-field" />
              <div className="skeleton h-6 w-12 rounded-field" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
