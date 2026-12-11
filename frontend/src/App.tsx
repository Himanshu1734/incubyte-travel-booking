export function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
              Incubyte Assessment
            </p>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Travel Booking System
            </h1>
          </div>
          <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800 ring-1 ring-inset ring-sky-200">
            Phase 3 Baseline
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-12 sm:px-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-semibold text-slate-900">
            Foundation Ready — Awaiting Assessment Requirements
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            The full-stack TypeScript, Express, persistent SQLite, and React + Tailwind CSS
            scaffolding is active. Domain-specific travel booking workflows will be implemented
            using Test-Driven Development once the official assessment specifications are confirmed.
          </p>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-4 text-xs text-slate-500 sm:px-6">
          Candidate: Himanshu Dave · Incubyte Software Craftsperson Assessment
        </div>
      </footer>
    </div>
  );
}

export default App;
