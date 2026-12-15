export default function LoadingPage() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="h-8 w-64 rounded-lg bg-[#E5EAF1]" />
          <div className="h-4 w-80 rounded-md bg-[#E5EAF1]/80" />
        </div>
        <div className="flex gap-2.5">
          <div className="h-10 w-36 rounded-lg bg-[#E5EAF1]" />
          <div className="h-10 w-36 rounded-lg bg-[#E5EAF1]" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="saas-card h-[126px] p-5">
            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-xl bg-[#E5EAF1]" />
              <div className="space-y-2">
                <div className="h-3 w-24 rounded bg-[#E5EAF1]" />
                <div className="h-7 w-16 rounded bg-[#E5EAF1]" />
              </div>
            </div>
            <div className="mt-5 h-3 w-40 rounded bg-[#F1F5F9]" />
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="saas-card h-[270px] p-6" />
        <div className="saas-card h-[270px] p-6" />
      </div>

      <div className="saas-card h-[320px] p-6" />
    </div>
  );
}
