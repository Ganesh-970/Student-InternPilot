import { createLiveAtsAdapter } from "./helpers";
export const ashbyAdapter = createLiveAtsAdapter(
  "ashby",
  57,
  "Ashby",
  "https://api.ashbyhq.com",
  "Active official public job-board API (Ramp, Notion, Perplexity AI, Sierra, Modal, Replit, Benchling) with direct /application URLs."
);
export default ashbyAdapter;
