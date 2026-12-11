export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div role="status" className="inline-flex items-center gap-2 text-sm text-slate-600">
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-teal-600"
      />
      <span>{label}</span>
    </div>
  );
}
