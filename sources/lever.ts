import { createLiveAtsAdapter } from "./helpers";
export const leverAdapter = createLiveAtsAdapter(
  "lever",
  55,
  "Lever",
  "https://api.lever.co",
  "Active official public JSON API across verified boards (Paytm, Zeta, Palantir) with direct /apply URLs."
);
export default leverAdapter;
