// Official verified university / internship career portals organized by country & state.
// Every URL points directly to an official company or government/university portal — ZERO aggregators, ZERO spam.

export interface OfficialRegionalPortal {
  company: string;
  country: string;
  state: string;
  city: string;
  program: string;
  url: string;
  domains: string[];
}

export const OFFICIAL_REGIONAL_PORTALS: OfficialRegionalPortal[] = [
  // INDIA — state-by-state official company university portals
  { company: "Google India", country: "India", state: "Karnataka", city: "Bengaluru", program: "STEP & SWE Internships", url: "https://www.google.com/about/careers/applications/students/", domains: ["Software Engineering", "AI / Machine Learning"] },
  { company: "Microsoft India", country: "India", state: "Telangana", city: "Hyderabad", program: "University Internship Program", url: "https://careers.microsoft.com/students/us/en", domains: ["Software Engineering", "Full Stack", "AI / Machine Learning"] },
  { company: "Amazon India", country: "India", state: "Karnataka", city: "Bengaluru", program: "SDE & Data Science Interns", url: "https://www.amazon.jobs/en/teams/internships-for-students", domains: ["Software Engineering", "Data Science & Analytics"] },
  { company: "Atlassian India", country: "India", state: "Karnataka", city: "Bengaluru", program: "Grad & Intern Program", url: "https://www.atlassian.com/company/careers/students", domains: ["Software Engineering", "Product Design / UX"] },
  { company: "Adobe India", country: "India", state: "Delhi NCR", city: "Noida", program: "University Research & Engineering Interns", url: "https://www.adobe.com/careers/university.html", domains: ["AI / Machine Learning", "Frontend / Web"] },
  { company: "Razorpay", country: "India", state: "Karnataka", city: "Bengaluru", program: "Engineering & Product Interns", url: "https://razorpay.com/jobs/", domains: ["Backend / Systems", "Full Stack"] },
  { company: "JPMorgan Chase India", country: "India", state: "Maharashtra", city: "Mumbai", program: "Software Engineer & Analyst Internships", url: "https://careers.jpmorgan.com/global/en/students/programs", domains: ["Software Engineering", "Quantitative / Finance"] },
  { company: "Morgan Stanley India", country: "India", state: "Maharashtra", city: "Mumbai", program: "Technology & Summer Analyst", url: "https://www.morganstanley.com/people-opportunities/students-graduates", domains: ["Software Engineering", "Quantitative / Finance"] },
  { company: "NVIDIA India", country: "India", state: "Maharashtra", city: "Pune", program: "Systems & AI Internships", url: "https://www.nvidia.com/en-us/about-nvidia/careers/university-recruiting/", domains: ["AI / Machine Learning", "Backend / Systems"] },
  { company: "Zoho", country: "India", state: "Tamil Nadu", city: "Chennai", program: "Software Engineering & Design Interns", url: "https://www.zoho.com/careers/", domains: ["Software Engineering", "Product Design / UX"] },
  { company: "Freshworks", country: "India", state: "Tamil Nadu", city: "Chennai", program: "Product & Engineering Internships", url: "https://www.freshworks.com/company/careers/", domains: ["Full Stack", "Product Management"] },
  { company: "AICTE National Portal", country: "India", state: "Delhi NCR", city: "New Delhi", program: "Official Government Verified Internships", url: "https://internship.aicte-india.org/", domains: ["Software Engineering", "Operations / Strategy", "Data Science & Analytics"] },
  { company: "TCS Research", country: "India", state: "West Bengal", city: "Kolkata", program: "Research & Innovation Internships", url: "https://www.tcs.com/careers", domains: ["Research Science", "Software Engineering"] },
  { company: "Infosys InStep", country: "India", state: "Karnataka", city: "Bengaluru", program: "Global Internship Program", url: "https://www.infosys.com/instep.html", domains: ["Software Engineering", "AI / Machine Learning"] },
  { company: "ISRO", country: "India", state: "Gujarat", city: "Ahmedabad", program: "Official Student Project & Research Internships", url: "https://www.isro.gov.in/Careers.html", domains: ["Research Science", "Backend / Systems"] },

  // UNITED STATES
  { company: "Google", country: "United States", state: "California", city: "Mountain View", program: "SWE, UX & Research Interns", url: "https://www.google.com/about/careers/applications/students/", domains: ["Software Engineering", "AI / Machine Learning", "Product Design / UX"] },
  { company: "Microsoft", country: "United States", state: "Washington", city: "Redmond", program: "Explore & SWE Internships", url: "https://careers.microsoft.com/students/us/en", domains: ["Software Engineering", "Product Management"] },
  { company: "Meta", country: "United States", state: "California", city: "Menlo Park", program: "University Engineering Internships", url: "https://www.metacareers.com/students/", domains: ["Software Engineering", "AI / Machine Learning"] },
  { company: "Apple", country: "United States", state: "California", city: "Cupertino", program: "Students & Hardware/Software Interns", url: "https://www.apple.com/careers/us/students.html", domains: ["Mobile (iOS / Android)", "Software Engineering"] },
  { company: "Goldman Sachs", country: "United States", state: "New York", city: "New York", program: "Engineering & Summer Analyst", url: "https://www.goldmansachs.com/careers/students/", domains: ["Quantitative / Finance", "Software Engineering"] },
  { company: "Tesla", country: "United States", state: "Texas", city: "Austin", program: "Engineering & AI Internships", url: "https://www.tesla.com/careers/search/?type=3", domains: ["AI / Machine Learning", "Backend / Systems"] },
  { company: "MIT Lincoln Lab", country: "United States", state: "Massachusetts", city: "Boston", program: "Summer Research Internships", url: "https://www.ll.mit.edu/careers/student-opportunities", domains: ["Research Science", "Security / Privacy"] },

  // UNITED KINGDOM
  { company: "DeepMind", country: "United Kingdom", state: "London", city: "London", program: "Research & Engineering Internships", url: "https://deepmind.google/about/careers/", domains: ["AI / Machine Learning", "Research Science"] },
  { company: "Monzo", country: "United Kingdom", state: "London", city: "London", program: "Engineering Internships", url: "https://monzo.com/careers/", domains: ["Backend / Systems", "Mobile (iOS / Android)"] },
  { company: "ARM", country: "United Kingdom", state: "Cambridgeshire", city: "Cambridge", program: "Graduate & Intern Engineering", url: "https://careers.arm.com/", domains: ["Backend / Systems", "Software Engineering"] },

  // CANADA
  { company: "Shopify", country: "Canada", state: "Ontario", city: "Toronto", program: "Engineering & Design Internships", url: "https://www.shopify.com/careers/internships", domains: ["Full Stack", "Product Design / UX"] },
  { company: "Wealthsimple", country: "Canada", state: "Ontario", city: "Toronto", program: "Student & Co-op Programs", url: "https://www.wealthsimple.com/en-ca/careers", domains: ["Software Engineering", "Data Science & Analytics"] },

  // GERMANY
  { company: "SAP", country: "Germany", state: "Baden-Württemberg", city: "Walldorf", program: "Students & Working Student Roles", url: "https://jobs.sap.com/content/Students/", domains: ["Software Engineering", "Operations / Strategy"] },
  { company: "Siemens", country: "Germany", state: "Bavaria", city: "Munich", program: "Engineering & AI Internships", url: "https://www.siemens.com/global/en/company/jobs/students.html", domains: ["Software Engineering", "AI / Machine Learning"] },

  // FRANCE
  { company: "Mistral AI", country: "France", state: "Île-de-France (Paris)", city: "Paris", program: "AI Research & Engineering Interns", url: "https://mistral.ai/careers/", domains: ["AI / Machine Learning", "Research Science"] },
  { company: "Datadog Paris", country: "France", state: "Île-de-France (Paris)", city: "Paris", program: "Campus Engineering Internships", url: "https://careers.datadoghq.com/campus/", domains: ["DevOps / Infrastructure", "Backend / Systems"] },

  // SINGAPORE
  { company: "Grab", country: "Singapore", state: "Central Region", city: "Singapore", program: "Internships & Graduate Programs", url: "https://grab.careers/", domains: ["Full Stack", "Data Science & Analytics"] },
  { company: "Sea / Shopee", country: "Singapore", state: "Central Region", city: "Singapore", program: "Tech & Product Internships", url: "https://careers.shopee.sg/students", domains: ["Software Engineering", "Product Management"] },

  // AUSTRALIA
  { company: "Canva", country: "Australia", state: "New South Wales", city: "Sydney", program: "Internships & Launchpad", url: "https://www.lifeatcanva.com/en/jobs/students-and-graduates/", domains: ["Frontend / Web", "Product Design / UX"] },
  { company: "Atlassian Australia", country: "Australia", state: "New South Wales", city: "Sydney", program: "Student & Grad Programs", url: "https://www.atlassian.com/company/careers/students", domains: ["Software Engineering", "Product Management"] },

  // IRELAND / NETHERLANDS / SWEDEN / SWITZERLAND
  { company: "Stripe Dublin", country: "Ireland", state: "Dublin", city: "Dublin", program: "University Internships (EMEA)", url: "https://stripe.com/jobs/university", domains: ["Software Engineering", "Backend / Systems"] },
  { company: "Adyen", country: "Netherlands", state: "North Holland (Amsterdam)", city: "Amsterdam", program: "Internships & Early Careers", url: "https://careers.adyen.com/", domains: ["Backend / Systems", "Data Science & Analytics"] },
  { company: "Spotify", country: "Sweden", state: "Stockholm", city: "Stockholm", program: "Global Student Internships", url: "https://www.lifeatspotify.com/students", domains: ["Data Science & Analytics", "Product Management"] },
  { company: "Google Zurich", country: "Switzerland", state: "Zurich", city: "Zurich", program: "EMEA Engineering & Research Interns", url: "https://www.google.com/about/careers/applications/students/", domains: ["AI / Machine Learning", "Backend / Systems"] },

  // JAPAN / SOUTH KOREA / UAE / BRAZIL / SPAIN / POLAND
  { company: "Sony", country: "Japan", state: "Tokyo", city: "Tokyo", program: "Global Internship Program", url: "https://www.sony.com/en/SonyInfo/Careers/", domains: ["AI / Machine Learning", "Software Engineering"] },
  { company: "Samsung Research", country: "South Korea", state: "Seoul", city: "Seoul", program: "University Internships", url: "https://research.samsung.com/careers", domains: ["AI / Machine Learning", "Mobile (iOS / Android)"] },
  { company: "Careem", country: "United Arab Emirates", state: "Dubai", city: "Dubai", program: "Tech & Data Internships", url: "https://www.careem.com/en-AE/careers/", domains: ["Software Engineering", "Data Science & Analytics"] },
  { company: "Nubank", country: "Brazil", state: "São Paulo", city: "São Paulo", program: "Engineering & Analytics Interns", url: "https://international.nubank.com.br/careers/", domains: ["Backend / Systems", "Data Science & Analytics"] },
  { company: "Cabify / Telefónica", country: "Spain", state: "Madrid", city: "Madrid", program: "Early Careers & Tech Internships", url: "https://cabify.com/en/careers", domains: ["Full Stack", "Product Management"] },
  { company: "Allegro", country: "Poland", state: "Masovian (Warsaw)", city: "Warsaw", program: "Summer Tech Experience", url: "https://about.allegro.eu/careers", domains: ["Software Engineering", "Data Science & Analytics"] },
];

export function getOfficialPortalsForRegion(country?: string, state?: string): OfficialRegionalPortal[] {
  if (!country || country === "all") return OFFICIAL_REGIONAL_PORTALS.slice(0, 12);
  const cLow = country.toLowerCase();
  const sLow = (state ?? "").toLowerCase();
  const inCountry = OFFICIAL_REGIONAL_PORTALS.filter((p) => p.country.toLowerCase() === cLow);
  if (sLow && sLow !== "all") {
    const exactState = inCountry.filter((p) => p.state.toLowerCase() === sLow);
    const otherState = inCountry.filter((p) => p.state.toLowerCase() !== sLow);
    return [...exactState, ...otherState];
  }
  return inCountry;
}
