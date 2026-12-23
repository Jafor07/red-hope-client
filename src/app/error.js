"use client";

export default function GlobalError({ reset }) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-box border border-base-300 bg-base-100 p-6 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-error/10 text-2xl text-error" aria-hidden="true">!</div>
        <h1 className="mt-4 font-display text-2xl font-bold text-secondary">This page could not load</h1>
        <p className="mt-2 text-sm leading-6 text-base-content/65">The server response was interrupted. Please reload the page to try again.</p>
        <button type="button" onClick={() => reset()} className="btn btn-primary mt-5">Reload page</button>
      </div>
    </main>
  );
}
