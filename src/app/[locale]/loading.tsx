export default function LocaleLoading() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-14 space-y-10 animate-pulse">
      <div className="space-y-4 border-b border-[#1D4B38] pb-10">
        <div className="h-3 w-36 rounded bg-[#1A4634]" />
        <div className="h-10 w-2/3 rounded bg-[#1A4634]" />
        <div className="h-5 w-1/2 rounded bg-[#163F2E]" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-48 border border-[#1D4B38] bg-white/90" />
        <div className="h-48 border border-[#1D4B38] bg-white/90" />
        <div className="h-48 border border-[#1D4B38] bg-white/90" />
      </div>
    </div>
  );
}

