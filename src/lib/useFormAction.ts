"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { initialState, type ActionState } from "./action-state";

/**
 * Runs a server action from a form without React's automatic form reset,
 * so typed values stay in place when validation or saving fails.
 */
export function useFormAction(action: (prev: ActionState, fd: FormData) => Promise<ActionState>) {
  const [state, dispatch, pending] = useActionState(action, initialState);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  }

  return { state, onSubmit, pending };
}
