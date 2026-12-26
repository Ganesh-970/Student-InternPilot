import { createLiveAtsAdapter } from "./helpers";
export const greenhouseAdapter = createLiveAtsAdapter(
  "greenhouse",
  54,
  "Greenhouse",
  "https://boards-api.greenhouse.io",
  "Active official public JSON API across verified company boards (Stripe, Rubrik, Databricks, Figma, Airbnb, Cloudflare, etc.)."
);
export default greenhouseAdapter;
