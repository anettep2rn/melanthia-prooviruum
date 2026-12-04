export type ActionState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  ok?: boolean;
};

export const initialState: ActionState = {};

export const GENERIC_ERROR =
  "Midagi läks valesti. Palun proovi uuesti – kui viga kordub, laadi leht uuesti.";
