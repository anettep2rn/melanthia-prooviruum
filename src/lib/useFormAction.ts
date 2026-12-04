"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { initialState, type ActionState } from "./action-state";

/**
 * Runs a server action from a form without React's automatic form reset,
 * so typed values stay in place when validation or saving fails.
 */
export function useFormAction(action: (prev: ActionState, fd: FormData) => Promise<ActionState>) {
  const [state, dispatch, pending] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement | null>(null);

  // After a failed submit, bring the first problem into view (the submit button
  // can be far from the error on a phone) and focus the field to fix.
  useEffect(() => {
    const form = formRef.current;
    if (!form || !(state.error || (state.fieldErrors && Object.keys(state.fieldErrors).length))) return;
    const target =
      form.querySelector<HTMLElement>('[aria-invalid="true"]') ?? form.querySelector<HTMLElement>('[role="alert"]');
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    if (target.matches("input, textarea, select")) target.focus({ preventScroll: true });
  }, [state]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    formRef.current = e.currentTarget;
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  }

  return { state, onSubmit, pending };
}
