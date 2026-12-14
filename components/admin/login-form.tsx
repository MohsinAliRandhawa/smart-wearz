"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { adminLogin, type ActionState } from "@/lib/actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(adminLogin, {});
  return (
    <form action={formAction} className="mt-7">
      <label className="label !mt-0" htmlFor="username">Username</label>
      <input
        id="username"
        name="username"
        type="text"
        autoComplete="username"
        required
        className="input"
        placeholder="Enter username"
      />
      <label className="label" htmlFor="password">Password</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        className="input"
        placeholder="Enter admin password"
      />
      {state.error ? (
        <p className="mt-4 rounded-2xl bg-red-50 p-3.5 font-medium text-red-800" role="alert">
          {state.error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-ac mt-6 w-full" disabled={pending}>
        <Lock size={17} className="h-4 w-4 sm:h-[17px] sm:w-[17px]" aria-hidden /> {pending ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}
