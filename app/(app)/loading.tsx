export default function LoadingPage() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-md bg-slate-200" />
          <div className="h-4 w-72 rounded-md bg-slate-200/80" />
        </div>
        <div className="h-10 w-36 rounded-lg bg-slate-200" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-28 rounded-xl border border-slate-200 bg-white p-5"
          />
        ))}
      </div>

      <div className="h-80 rounded-xl border border-slate-200 bg-white" />
    </div>
  );
}
