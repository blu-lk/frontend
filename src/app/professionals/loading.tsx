export default function GlobalLoading() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center bg-white px-6">
      <div className="flex flex-col items-center gap-4">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E5E7EB] border-t-[#0055FF]" />
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6B7280]">
          Loading Blu
        </span>
      </div>
    </div>
  );
}
