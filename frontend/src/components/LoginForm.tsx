"use client";

import { useState, type FormEvent } from "react";

import { navigateTo } from "@/lib/navigation";

const initialFormState = {
  username: "",
  password: "",
};

export const LoginForm = () => {
  const [formState, setFormState] = useState(initialFormState);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify(formState),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { detail?: string };
        setErrorMessage(payload.detail ?? "Unable to sign in.");
        return;
      }

      navigateTo("/");
    } catch {
      setErrorMessage("Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label
          htmlFor="username"
          className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gray-text)]"
        >
          Username
        </label>
        <input
          id="username"
          value={formState.username}
          onChange={(event) =>
            setFormState((prev) => ({ ...prev, username: event.target.value }))
          }
          className="w-full rounded-2xl border border-[var(--stroke)] bg-white px-4 py-3 text-sm font-medium text-[var(--navy-dark)] outline-none transition focus:border-[var(--primary-blue)]"
          autoComplete="username"
          required
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--gray-text)]"
        >
          Password
        </label>
        <input
          id="password"
          type="password"
          value={formState.password}
          onChange={(event) =>
            setFormState((prev) => ({ ...prev, password: event.target.value }))
          }
          className="w-full rounded-2xl border border-[var(--stroke)] bg-white px-4 py-3 text-sm font-medium text-[var(--navy-dark)] outline-none transition focus:border-[var(--primary-blue)]"
          autoComplete="current-password"
          required
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-[var(--secondary-purple)] px-5 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-white transition enabled:hover:brightness-110 disabled:cursor-wait disabled:opacity-70"
      >
        {isSubmitting ? "Signing in..." : "Sign in"}
      </button>

      {errorMessage ? (
        <p
          role="alert"
          className="rounded-2xl border border-[var(--stroke)] bg-white px-4 py-3 text-sm text-[var(--secondary-purple)]"
        >
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
};
