import { fieldErrors } from "./api";
// Puts server-side zod field errors under the matching inputs.
export function applyServerErrors(error, setError) {
  const fe = fieldErrors(error);
  let any = false;
  Object.entries(fe).forEach(([k, msgs]) => { if (msgs?.length) { setError(k, { type: "server", message: msgs[0] }); any = true; } });
  return any;
}
