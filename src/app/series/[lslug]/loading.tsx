export default function Loading() {
  return (
    <main className="animate-fade-in">
      <div className="relative min-h-[70vh] overflow-hidden">
        <div className="absolute inset-0 bg-[#1a1a1a]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/80 to-transparent" />
        <div className="mx-auto w-full max-w-[1800px] px-4 pt-28 sm:px-6 lg:px-10">
          <div className="h-6 w-32 animate-pulse rounded bg-white/[0.06]" />
          <div className="mt-8 h-14 w-[min(560px,80%)] animate-pulse rounded bg-white/[0.08]" />
          <div className="mt-5 h-4 w-72 animate-pulse rounded bg-white/[0.06]" />
          <div className="mt-6 h-16 w-[min(640px,90%)] animate-pulse rounded bg-white/[0.04]" />
          <div className="mt-8 flex gap-3">
            <div className="h-11 w-36 animate-pulse rounded-md bg-white/[0.12]" />
            <div className="h-11 w-32 animate-pulse rounded-md bg-white/[0.06]" />
          </div>
        </div>
      </div>
      <div className="mx-auto mt-8 w-full max-w-[1800px] space-y-3 px-4 sm:px-6 lg:px-10">
        <div className="h-5 w-40 animate-pulse rounded bg-white/[0.06]" />
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-24 animate-pulse rounded-lg border border-white/[0.05] bg-white/[0.03]"
          />
        ))}
      </div>
    </main>
  );
}
