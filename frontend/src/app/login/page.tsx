import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="relative min-h-screen overflow-hidden px-6 py-12">
      <div className="pointer-events-none absolute left-0 top-0 h-[420px] w-[420px] -translate-x-1/3 -translate-y-1/3 rounded-full bg-[radial-gradient(circle,_rgba(32,157,215,0.25)_0%,_rgba(32,157,215,0.05)_55%,_transparent_70%)]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[520px] w-[520px] translate-x-1/4 translate-y-1/4 rounded-full bg-[radial-gradient(circle,_rgba(117,57,145,0.18)_0%,_rgba(117,57,145,0.05)_55%,_transparent_75%)]" />

      <div className="relative mx-auto flex min-h-[calc(100vh-6rem)] max-w-5xl items-center justify-center">
        <section className="grid w-full max-w-4xl gap-8 rounded-[32px] border border-[var(--stroke)] bg-white/85 p-8 shadow-[var(--shadow)] backdrop-blur lg:grid-cols-[1.2fr_0.8fr] lg:p-10">
          <div className="rounded-[28px] bg-[var(--surface)] p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[var(--gray-text)]">
              Project Management MVP
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold text-[var(--navy-dark)]">
              Sign in to open your Kanban board.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--gray-text)]">
              This MVP keeps the login intentionally simple so we can focus on
              the board workflow. Use the demo credentials below to continue.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--stroke)] bg-white px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gray-text)]">
                  Username
                </p>
                <p className="mt-2 text-lg font-semibold text-[var(--primary-blue)]">
                  user
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--stroke)] bg-white px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gray-text)]">
                  Password
                </p>
                <p className="mt-2 text-lg font-semibold text-[var(--primary-blue)]">
                  password
                </p>
              </div>
            </div>
          </div>

          <section className="rounded-[28px] border border-[var(--stroke)] bg-white p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--gray-text)]">
              Demo Sign In
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-[var(--navy-dark)]">
              Welcome back
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--gray-text)]">
              Enter the demo credentials to reach the board.
            </p>
            <div className="mt-8">
              <LoginForm />
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
