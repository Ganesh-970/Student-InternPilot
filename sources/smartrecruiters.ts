import { createLiveAtsAdapter } from "./helpers";
export const smartrecruitersAdapter = createLiveAtsAdapter(
  "smartrecruiters",
  58,
  "SmartRecruiters",
  "https://api.smartrecruiters.com",
  "Active official public postings API (Swiggy live India internships)."
);
export default smartrecruitersAdapter;
