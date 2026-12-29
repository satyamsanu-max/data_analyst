"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction, signUpAction, type AuthState } from "@/app/auth-actions";
import { AuthCard, Field, Notice, Submit } from "./auth-fields";

const link = "font-medium text-primary hover:underline";

export function AuthForm({
  mode,
  notice,
  next,
  track,
}: {
  mode: "signin" | "signup";
  notice?: string;
  next?: string;
  /** Chosen on the landing page, carried through to the new account. */
  track?: string;
}) {
  const signup = mode === "signup";
  const [state, formAction] = useActionState<AuthState, FormData>(
    signup ? signUpAction : signInAction,
    undefined,
  );

  return (
    <AuthCard
      title={signup ? "Create your account" : "Welcome back"}
      blurb={
        !signup ? (
          "Sign in to pick up where you left off."
        ) : track ? (
          <>
            Starting <span className="font-medium text-foreground">{track}</span>.{" "}
            <Link href="/#tracks" className={link}>
              Change
            </Link>
          </>
        ) : (
          "Choose a track after creating your account."
        )
      }
      footer={
        signup ? (
          <>
            Already have an account?{" "}
            <Link href="/signin" className={link}>
              Sign in
            </Link>
          </>
        ) : (
          <>
            New here?{" "}
            <Link href="/signup" className={link}>
              Create an account
            </Link>
          </>
        )
      }
    >
      <form action={formAction} className="mt-7 space-y-5">
        {notice && <Notice tone="ok">{notice}</Notice>}
        {next && <input type="hidden" name="next" value={next} />}
        {track && <input type="hidden" name="track" value={track} />}
        {signup && <Field label="Name (optional)" name="name" autoComplete="name" required={false} />}
        <Field
          label="Email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={signup ? "new-password" : "current-password"}
          hint={signup ? "At least 8 characters, with a letter and a number." : undefined}
          aside={
            !signup && (
              <Link href="/forgot" className="text-sm text-primary hover:underline">
                Forgot it?
              </Link>
            )
          }
        />
        {state?.error && <Notice tone="error">{state.error}</Notice>}
        <Submit label={signup ? "Create account" : "Sign in"} />
      </form>
    </AuthCard>
  );
}
