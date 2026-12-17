"use client";

export default function BlogError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="bg-white px-6 pb-20 pt-20">
      <div className="mx-auto max-w-xl rounded-container border border-slate-200 bg-surface-canvas px-6 py-16 text-center shadow-card">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal">
          Blog
        </p>
        <h1 className="mt-4 font-quicksand text-3xl font-semibold text-royal-ink">
          We couldn&apos;t load the articles
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          The newsroom is temporarily unavailable. Refresh the page to try
          loading the latest articles again.
        </p>
        <button
          type="button"
          onClick={() => {
            reset();
            window.location.reload();
          }}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-pill bg-royal px-5 text-sm font-semibold text-white transition-colors hover:bg-royal-dark focus:outline-none focus:ring-4 focus:ring-royal/20"
        >
          Refresh page
        </button>
      </div>
    </main>
  );
}
