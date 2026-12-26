import type { Company, Internship, WorkMode } from "./types";

export interface IndiaOrgSpec {
  slug: string;
  name: string;
  domain: string;
  url: string;
  category: "startup" | "tata_enterprise" | "bigtech" | "iit" | "nit" | "govt";
  city: string;
  state: string;
  workMode: WorkMode;
  desc: string;
  roles: Array<{
    title: string;
    domain: string;
    skills: string[];
    nice?: string[];
    duration: string;
    paid: boolean | null;
    years: string[];
  }>;
}

const SWE_CORE = (extra: string[] = []) => ({
  title: "Software Engineering Intern",
  domain: "Software Engineering",
  skills: ["Python", "Java", "SQL", "Git", "REST APIs", ...extra],
  nice: ["Docker", "System Design", "CI/CD"],
  duration: "2–6 months",
  paid: true as boolean | null,
  years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"],
});

const FE_ROLE = {
  title: "Frontend / Web Development Intern",
  domain: "Frontend / Web",
  skills: ["React", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS"],
  nice: ["Next.js", "Accessibility", "Testing"],
  duration: "2–6 months",
  paid: true as boolean | null,
  years: ["1st Year", "2nd Year", "3rd Year", "4th Year / Final"],
};

const BE_ROLE = {
  title: "Backend & Distributed Systems Intern",
  domain: "Backend / Systems",
  skills: ["Java", "Go", "Python", "PostgreSQL", "REST APIs", "Microservices"],
  nice: ["Redis", "Kubernetes", "AWS"],
  duration: "3–6 months",
  paid: true as boolean | null,
  years: ["3rd Year", "4th Year / Final", "Masters"],
};

const FS_ROLE = {
  title: "Full Stack Development Intern",
  domain: "Full Stack",
  skills: ["React", "Node.js", "TypeScript", "SQL", "MongoDB", "REST APIs"],
  nice: ["Next.js", "Docker", "Git"],
  duration: "2–6 months",
  paid: true as boolean | null,
  years: ["2nd Year", "3rd Year", "4th Year / Final"],
};

const AI_ROLE = {
  title: "AI / Machine Learning Intern",
  domain: "AI / Machine Learning",
  skills: ["Python", "PyTorch", "NLP", "LLM", "Scikit-learn", "Statistics"],
  nice: ["RAG", "TensorFlow", "Docker"],
  duration: "2–6 months",
  paid: true as boolean | null,
  years: ["3rd Year", "4th Year / Final", "Masters", "PhD"],
};

const DS_ROLE = {
  title: "Data Science & Analytics Intern",
  domain: "Data Science & Analytics",
  skills: ["SQL", "Python", "Pandas", "Statistics", "Excel", "Data Visualization"],
  nice: ["Tableau", "Power BI", "A/B Testing"],
  duration: "2–6 months",
  paid: true as boolean | null,
  years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"],
};

const PM_ROLE = {
  title: "Product Management Intern",
  domain: "Product Management",
  skills: ["Product Strategy", "Metrics", "User Research", "Agile", "SQL"],
  nice: ["Figma", "A/B Testing", "Roadmapping"],
  duration: "2–3 months",
  paid: true as boolean | null,
  years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"],
};

const UX_ROLE = {
  title: "UI/UX & Product Design Intern",
  domain: "Product Design / UX",
  skills: ["Figma", "UI/UX", "Prototyping", "Design Systems", "User Research"],
  nice: ["Accessibility", "HTML", "CSS"],
  duration: "2–6 months",
  paid: true as boolean | null,
  years: ["1st Year", "2nd Year", "3rd Year", "4th Year / Final"],
};

const MOB_ROLE = {
  title: "Mobile App Intern (Android / iOS)",
  domain: "Mobile (iOS / Android)",
  skills: ["Android", "Kotlin", "Flutter", "REST APIs", "Git"],
  nice: ["iOS", "Swift", "React Native"],
  duration: "2–6 months",
  paid: true as boolean | null,
  years: ["2nd Year", "3rd Year", "4th Year / Final"],
};

const SEC_ROLE = {
  title: "Cybersecurity & InfoSec Intern",
  domain: "Security / Privacy",
  skills: ["Cybersecurity", "Linux", "Python", "OAuth", "Git"],
  nice: ["Docker", "AWS", "CI/CD"],
  duration: "3–6 months",
  paid: true as boolean | null,
  years: ["3rd Year", "4th Year / Final", "Masters"],
};

const DEVOPS_ROLE = {
  title: "Cloud & DevOps Intern",
  domain: "DevOps / Infrastructure",
  skills: ["Linux", "Docker", "Kubernetes", "CI/CD", "AWS", "Git"],
  nice: ["Terraform", "Python", "GCP"],
  duration: "3–6 months",
  paid: true as boolean | null,
  years: ["3rd Year", "4th Year / Final", "Masters"],
};

const OPS_ROLE = {
  title: "Business Operations & Strategy Intern",
  domain: "Operations / Strategy",
  skills: ["Excel", "Metrics", "Data Visualization", "SQL"],
  nice: ["Power BI", "Product Strategy"],
  duration: "2–4 months",
  paid: null as boolean | null,
  years: ["1st Year", "2nd Year", "3rd Year", "4th Year / Final", "Recent Alumni"],
};

const FIN_ROLE = {
  title: "Quantitative & Finance Analyst Intern",
  domain: "Quantitative / Finance",
  skills: ["Python", "SQL", "Statistics", "Financial Modeling", "Excel"],
  nice: ["Pandas", "Data Visualization"],
  duration: "2–6 months",
  paid: true as boolean | null,
  years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"],
};

const RESEARCH_FELLOW = (topic: string, extraSkills: string[] = []) => ({
  title: `Summer Research Fellowship — ${topic}`,
  domain: "Research Science",
  skills: ["Python", "Statistics", "Linux", ...extraSkills],
  nice: ["PyTorch", "C++", "Git"],
  duration: "8–12 weeks",
  paid: null as boolean | null,
  years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters", "PhD"],
});

const CORE_ENG_ROLE = (title: string, extraSkills: string[]) => ({
  title,
  domain: "Backend / Systems",
  skills: ["C", "C++", "Python", "Embedded Systems", ...extraSkills],
  nice: ["Linux", "Git"],
  duration: "2–6 months",
  paid: null as boolean | null,
  years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"],
});

const TECH_STARTUP_ROLES = () => [SWE_CORE(), FE_ROLE, BE_ROLE, FS_ROLE, DS_ROLE, PM_ROLE, UX_ROLE];
const BIGTECH_ROLES = () => [SWE_CORE(["C++"]), AI_ROLE, DS_ROLE, BE_ROLE, FE_ROLE, DEVOPS_ROLE, SEC_ROLE, PM_ROLE];
const ENTERPRISE_ROLES = () => [SWE_CORE(), FS_ROLE, DS_ROLE, AI_ROLE, DEVOPS_ROLE, OPS_ROLE];
const IIT_ROLES = () => [
  RESEARCH_FELLOW("AI, ML & Deep Learning", ["PyTorch", "NLP"]),
  RESEARCH_FELLOW("Systems, Cloud & Cybersecurity", ["Distributed Systems", "Cybersecurity"]),
  RESEARCH_FELLOW("Data Science & Computational Engineering", ["Pandas", "Scikit-learn"]),
  RESEARCH_FELLOW("VLSI, Robotics & Embedded Systems", ["C++", "Embedded Systems"]),
  RESEARCH_FELLOW("Mechanical, Energy & Sustainable Tech", ["Excel", "Data Visualization"]),
];
const NIT_ROLES = () => [
  RESEARCH_FELLOW("Computer Science & Machine Learning", ["PyTorch", "SQL"]),
  RESEARCH_FELLOW("Electronics, IoT & Embedded Systems", ["C", "Embedded Systems"]),
  RESEARCH_FELLOW("Core Engineering & Simulation", ["Python", "C++"]),
  RESEARCH_FELLOW("Data Analytics & Smart Infrastructure", ["Pandas", "Excel"]),
];

export const INDIA_ORG_CATALOG: IndiaOrgSpec[] = [
  // ================= STARTUPS & UNICORNS =================
  { slug: "paytm", name: "Paytm", domain: "paytm.com", url: "https://jobs.lever.co/paytm", category: "startup", city: "Noida", state: "Delhi NCR", workMode: "hybrid", desc: "India's leading digital payments & fintech platform.", roles: [SWE_CORE(), BE_ROLE, FS_ROLE, AI_ROLE, DS_ROLE, MOB_ROLE, PM_ROLE, SEC_ROLE, OPS_ROLE] },
  { slug: "razorpay", name: "Razorpay", domain: "razorpay.com", url: "https://razorpay.com/jobs/", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "Full-stack financial & payments platform for Indian businesses.", roles: TECH_STARTUP_ROLES() },
  { slug: "phonepe", name: "PhonePe", domain: "phonepe.com", url: "https://www.phonepe.com/careers/", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "UPI payments, wealth, and fintech ecosystem serving 500M+ users.", roles: [SWE_CORE(), BE_ROLE, MOB_ROLE, DS_ROLE, AI_ROLE, SEC_ROLE, PM_ROLE] },
  { slug: "flipkart", name: "Flipkart", domain: "flipkart.com", url: "https://www.flipkartcareers.com/", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "India's e-commerce marketplace running GRiD & Runway internships.", roles: [SWE_CORE(), AI_ROLE, DS_ROLE, BE_ROLE, FE_ROLE, PM_ROLE, UX_ROLE, OPS_ROLE] },
  { slug: "zomato", name: "Zomato", domain: "zomato.com", url: "https://www.zomato.com/careers", category: "startup", city: "Gurugram", state: "Delhi NCR", workMode: "onsite", desc: "Food delivery, dining, and quick-commerce technology platform.", roles: [SWE_CORE(), BE_ROLE, MOB_ROLE, DS_ROLE, PM_ROLE, UX_ROLE, OPS_ROLE] },
  { slug: "swiggy", name: "Swiggy", domain: "swiggy.com", url: "https://careers.swiggy.com/", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "On-demand convenience & Instamart hyperlocal logistics.", roles: [SWE_CORE(), AI_ROLE, DS_ROLE, BE_ROLE, MOB_ROLE, PM_ROLE, OPS_ROLE] },
  { slug: "cred", name: "CRED", domain: "cred.club", url: "https://careers.cred.club/", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "High-craft fintech & rewards app for creditworthy Indians.", roles: [BE_ROLE, FE_ROLE, MOB_ROLE, UX_ROLE, DS_ROLE, PM_ROLE] },
  { slug: "meesho", name: "Meesho", domain: "meesho.com", url: "https://www.meesho.io/jobs", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "Social & value e-commerce powering millions of small sellers.", roles: [SWE_CORE(), AI_ROLE, DS_ROLE, BE_ROLE, MOB_ROLE, PM_ROLE] },
  { slug: "groww", name: "Groww", domain: "groww.in", url: "https://groww.in/careers", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "Retail investing, mutual funds, and stock trading platform.", roles: [SWE_CORE(), BE_ROLE, MOB_ROLE, FE_ROLE, FIN_ROLE, DS_ROLE] },
  { slug: "zerodha", name: "Zerodha", domain: "zerodha.com", url: "https://zerodha.com/careers/", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "India's largest stockbroker built with lean engineering teams.", roles: [BE_ROLE, FE_ROLE, MOB_ROLE, FIN_ROLE, DEVOPS_ROLE] },
  { slug: "nykaa", name: "Nykaa", domain: "nykaa.com", url: "https://www.nykaa.com/careers", category: "startup", city: "Mumbai", state: "Maharashtra", workMode: "hybrid", desc: "Omnichannel beauty, fashion & lifestyle e-commerce leader.", roles: [FS_ROLE, FE_ROLE, DS_ROLE, PM_ROLE, UX_ROLE, OPS_ROLE] },
  { slug: "zoho", name: "Zoho", domain: "zoho.com", url: "https://www.zoho.com/careers/", category: "startup", city: "Chennai", state: "Tamil Nadu", workMode: "onsite", desc: "Global SaaS suite built out of Tamil Nadu with zero-VC culture.", roles: [SWE_CORE(["C++"]), FE_ROLE, FS_ROLE, AI_ROLE, UX_ROLE, MOB_ROLE, OPS_ROLE] },
  { slug: "freshworks", name: "Freshworks", domain: "freshworks.com", url: "https://www.freshworks.com/company/careers/", category: "startup", city: "Chennai", state: "Tamil Nadu", workMode: "hybrid", desc: "Modern AI-powered customer & IT service software.", roles: [SWE_CORE(), FS_ROLE, FE_ROLE, AI_ROLE, DS_ROLE, PM_ROLE] },
  { slug: "postman", name: "Postman", domain: "postman.com", url: "https://www.postman.com/company/careers/", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "World's leading API platform born in Bengaluru.", roles: [SWE_CORE(), FE_ROLE, BE_ROLE, FS_ROLE, UX_ROLE, DEVOPS_ROLE] },
  { slug: "browserstack", name: "BrowserStack", domain: "browserstack.com", url: "https://www.browserstack.com/careers", category: "startup", city: "Mumbai", state: "Maharashtra", workMode: "remote", desc: "Software testing & developer cloud platform.", roles: [SWE_CORE(), FE_ROLE, BE_ROLE, DEVOPS_ROLE, PM_ROLE] },
  { slug: "ola-electric", name: "Ola / Krutrim AI", domain: "olacabs.com", url: "https://www.olacabs.com/careers", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "EV mobility and India's sovereign multilingual AI lab.", roles: [AI_ROLE, SWE_CORE(), CORE_ENG_ROLE("Embedded & Firmware Intern", ["Linux"]), DS_ROLE, MOB_ROLE] },
  { slug: "ather", name: "Ather Energy", domain: "atherenergy.com", url: "https://www.atherenergy.com/careers", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "Smart electric scooters, connected software & battery systems.", roles: [CORE_ENG_ROLE("EV Firmware & Embedded Intern", ["Linux"]), SWE_CORE(), AI_ROLE, DS_ROLE, UX_ROLE] },
  { slug: "zepto", name: "Zepto", domain: "zeptonow.com", url: "https://www.zeptonow.com/careers", category: "startup", city: "Mumbai", state: "Maharashtra", workMode: "onsite", desc: "Fast-growing 10-minute quick-commerce startup.", roles: [BE_ROLE, FS_ROLE, MOB_ROLE, DS_ROLE, PM_ROLE, OPS_ROLE] },
  { slug: "urban-company", name: "Urban Company", domain: "urbancompany.com", url: "https://careers.urbancompany.com/", category: "startup", city: "Gurugram", state: "Delhi NCR", workMode: "hybrid", desc: "Asia's largest tech-enabled home services marketplace.", roles: [SWE_CORE(), BE_ROLE, MOB_ROLE, DS_ROLE, PM_ROLE] },
  { slug: "lenskart", name: "Lenskart", domain: "lenskart.com", url: "https://hiring.lenskart.com/", category: "startup", city: "Gurugram", state: "Delhi NCR", workMode: "onsite", desc: "Omnichannel eyewear giant combining AR, supply chain & retail.", roles: [SWE_CORE(), FS_ROLE, AI_ROLE, DS_ROLE, OPS_ROLE] },
  { slug: "delhivery", name: "Delhivery", domain: "delhivery.com", url: "https://www.delhivery.com/careers/", category: "startup", city: "Gurugram", state: "Delhi NCR", workMode: "hybrid", desc: "Largest integrated logistics & supply chain platform in India.", roles: [BE_ROLE, AI_ROLE, DS_ROLE, DEVOPS_ROLE, OPS_ROLE] },
  { slug: "inmobi", name: "InMobi / Glance", domain: "inmobi.com", url: "https://www.inmobi.com/company/careers", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "Global marketing cloud & AI lock-screen content platform.", roles: [SWE_CORE(), AI_ROLE, DS_ROLE, BE_ROLE, PM_ROLE] },
  { slug: "sharechat", name: "ShareChat / Moj", domain: "sharechat.com", url: "https://sharechat.com/careers", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "Indic social media & short-video platforms at massive scale.", roles: [AI_ROLE, BE_ROLE, MOB_ROLE, DS_ROLE, PM_ROLE] },
  { slug: "darwinbox", name: "Darwinbox", domain: "darwinbox.com", url: "https://darwinbox.com/careers", category: "startup", city: "Hyderabad", state: "Telangana", workMode: "hybrid", desc: "Fast-growing enterprise HR SaaS unicorn from Hyderabad.", roles: [FS_ROLE, FE_ROLE, BE_ROLE, AI_ROLE, PM_ROLE, UX_ROLE] },
  { slug: "juspay", name: "Juspay", domain: "juspay.in", url: "https://juspay.in/careers", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "Core payments infrastructure handling billions of transactions.", roles: [BE_ROLE, SWE_CORE(), FE_ROLE, MOB_ROLE, SEC_ROLE] },
  { slug: "physicswallah", name: "PhysicsWallah (PW)", domain: "pw.live", url: "https://www.pw.live/careers", category: "startup", city: "Noida", state: "Delhi NCR", workMode: "onsite", desc: "India's affordable edtech unicorn serving millions of students.", roles: [FS_ROLE, FE_ROLE, MOB_ROLE, DS_ROLE, PM_ROLE, OPS_ROLE] },
  { slug: "dream11", name: "Dream11 (Dream Sports)", domain: "dreamsports.group", url: "https://www.dreamsports.group/careers/", category: "startup", city: "Mumbai", state: "Maharashtra", workMode: "onsite", desc: "High-concurrency sports tech & fantasy gaming ecosystem.", roles: [BE_ROLE, MOB_ROLE, DS_ROLE, AI_ROLE, DEVOPS_ROLE] },
  { slug: "pixxel", name: "Pixxel Space", domain: "pixxel.space", url: "https://www.pixxel.space/careers", category: "startup", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "Hyperspectral earth-imaging satellite startup.", roles: [AI_ROLE, CORE_ENG_ROLE("Satellite Systems & Firmware Intern", ["Python"]), DS_ROLE, DEVOPS_ROLE] },
  { slug: "chargebee", name: "Chargebee", domain: "chargebee.com", url: "https://www.chargebee.com/careers/", category: "startup", city: "Chennai", state: "Tamil Nadu", workMode: "remote", desc: "Subscription billing & revenue growth SaaS platform.", roles: [SWE_CORE(), FS_ROLE, FE_ROLE, DS_ROLE, PM_ROLE] },
  { slug: "pinelabs", name: "Pine Labs", domain: "pinelabs.com", url: "https://www.pinelabs.com/careers", category: "startup", city: "Noida", state: "Delhi NCR", workMode: "hybrid", desc: "Merchant commerce & POS fintech leader across India & APAC.", roles: [SWE_CORE(), BE_ROLE, MOB_ROLE, SEC_ROLE, OPS_ROLE] },

  // ================= TATA & INDIAN MNCS =================
  { slug: "tcs", name: "Tata Consultancy Services (TCS)", domain: "tcs.com", url: "https://www.tcs.com/careers/india", category: "tata_enterprise", city: "Mumbai", state: "Maharashtra", workMode: "hybrid", desc: "India's largest IT services firm offering Research & Remote Internships.", roles: [SWE_CORE(), FS_ROLE, AI_ROLE, DS_ROLE, DEVOPS_ROLE, SEC_ROLE, OPS_ROLE] },
  { slug: "tcs-research", name: "TCS Research", domain: "tcs.com", url: "https://www.tcs.com/what-we-do/research/careers", category: "tata_enterprise", city: "Pune", state: "Maharashtra", workMode: "hybrid", desc: "Flagship industrial research internships across AI, Robotics & Systems.", roles: [AI_ROLE, RESEARCH_FELLOW("Applied Computing & AI", ["PyTorch"]), RESEARCH_FELLOW("Systems & Security", ["Cybersecurity", "C++"]), DS_ROLE] },
  { slug: "tata-elxsi", name: "Tata Elxsi", domain: "tataelxsi.com", url: "https://www.tataelxsi.com/careers", category: "tata_enterprise", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "Design, automotive EV software, embedded AI & media engineering.", roles: [CORE_ENG_ROLE("Automotive Embedded Software Intern", ["Linux"]), AI_ROLE, UX_ROLE, SWE_CORE(["C++"]), DS_ROLE] },
  { slug: "tata-digital", name: "Tata Digital", domain: "tatadigital.com", url: "https://www.tatadigital.com/careers", category: "tata_enterprise", city: "Mumbai", state: "Maharashtra", workMode: "hybrid", desc: "Consumer super-app Tata Neu spanning fintech, retail & travel.", roles: [FS_ROLE, FE_ROLE, MOB_ROLE, DS_ROLE, PM_ROLE, UX_ROLE] },
  { slug: "tata-motors", name: "Tata Motors", domain: "tatamotors.com", url: "https://www.tatamotors.com/careers/", category: "tata_enterprise", city: "Pune", state: "Maharashtra", workMode: "onsite", desc: "EV & commercial mobility leader offering engineering internships.", roles: [CORE_ENG_ROLE("EV Powertrain & Controls Intern", ["Python"]), CORE_ENG_ROLE("CAD / Mechanical Intern", []), AI_ROLE, DS_ROLE, OPS_ROLE] },
  { slug: "tata-steel", name: "Tata Steel", domain: "tatasteel.com", url: "https://www.tatasteel.com/careers/", category: "tata_enterprise", city: "Jamshedpur", state: "Jharkhand", workMode: "onsite", desc: "Global steel leader running Aspire & vocational student training.", roles: [CORE_ENG_ROLE("Industrial Automation & Plant Intern", []), DS_ROLE, SWE_CORE(), OPS_ROLE] },
  { slug: "infosys", name: "Infosys (InStep)", domain: "infosys.com", url: "https://www.infosys.com/instep.html", category: "tata_enterprise", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "World-ranked InStep global internship across AI, Cloud & Consulting.", roles: ENTERPRISE_ROLES() },
  { slug: "wipro", name: "Wipro", domain: "wipro.com", url: "https://careers.wipro.com/early-careers", category: "tata_enterprise", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "Global consulting & technology company with WILP & intern programs.", roles: ENTERPRISE_ROLES() },
  { slug: "hcltech", name: "HCLTech", domain: "hcltech.com", url: "https://www.hcltech.com/careers/campus-hiring", category: "tata_enterprise", city: "Noida", state: "Delhi NCR", workMode: "hybrid", desc: "Global engineering & cloud enterprise serving Fortune 500 clients.", roles: ENTERPRISE_ROLES() },
  { slug: "tech-mahindra", name: "Tech Mahindra", domain: "techmahindra.com", url: "https://careers.techmahindra.com/", category: "tata_enterprise", city: "Pune", state: "Maharashtra", workMode: "hybrid", desc: "Telecom, 5G, AI & digital transformation engineering.", roles: [SWE_CORE(), AI_ROLE, DEVOPS_ROLE, FS_ROLE, DS_ROLE] },
  { slug: "reliance-jio", name: "Reliance Jio Platforms", domain: "jio.com", url: "https://careers.jio.com/", category: "tata_enterprise", city: "Navi Mumbai", state: "Maharashtra", workMode: "onsite", desc: "India's largest telecom, 5G & digital platforms conglomerate.", roles: [SWE_CORE(), BE_ROLE, AI_ROLE, DEVOPS_ROLE, MOB_ROLE, SEC_ROLE, DS_ROLE] },
  { slug: "lnt", name: "Larsen & Toubro (L&T)", domain: "larsentoubro.com", url: "https://www.larsentoubro.com/corporate/careers/", category: "tata_enterprise", city: "Mumbai", state: "Maharashtra", workMode: "onsite", desc: "Infrastructure, defense, engineering & digital solutions.", roles: [CORE_ENG_ROLE("Electrical & Core Engineering Intern", []), CORE_ENG_ROLE("Civil & Infrastructure Intern", []), SWE_CORE(), DS_ROLE, OPS_ROLE] },
  { slug: "ltimindtree", name: "LTIMindtree", domain: "ltimindtree.com", url: "https://www.ltimindtree.com/careers/", category: "tata_enterprise", city: "Pune", state: "Maharashtra", workMode: "hybrid", desc: "Enterprise cloud, data & AI engineering consulting firm.", roles: ENTERPRISE_ROLES() },
  { slug: "mahindra", name: "Mahindra & Mahindra", domain: "mahindra.com", url: "https://jobs.mahindracareers.com/", category: "tata_enterprise", city: "Mumbai", state: "Maharashtra", workMode: "onsite", desc: "Automotive, EV, farm tech & software engineering internships.", roles: [CORE_ENG_ROLE("Automotive & Robotics Intern", []), AI_ROLE, DS_ROLE, OPS_ROLE] },
  { slug: "bajaj-finserv", name: "Bajaj Finserv", domain: "bajajfinserv.in", url: "https://www.bajajfinserv.in/careers", category: "tata_enterprise", city: "Pune", state: "Maharashtra", workMode: "hybrid", desc: "India's diversified NBFC, lending & digital finance group.", roles: [SWE_CORE(), DS_ROLE, FIN_ROLE, PM_ROLE, OPS_ROLE] },
  { slug: "hdfc-bank", name: "HDFC Bank", domain: "hdfcbank.com", url: "https://www.hdfcbank.com/personal/about-us/careers", category: "tata_enterprise", city: "Mumbai", state: "Maharashtra", workMode: "onsite", desc: "India's largest private sector bank & digital banking tech.", roles: [SWE_CORE(), DS_ROLE, FIN_ROLE, SEC_ROLE, OPS_ROLE] },
  { slug: "icici-bank", name: "ICICI Bank", domain: "icicicareers.com", url: "https://www.icicicareers.com/", category: "tata_enterprise", city: "Mumbai", state: "Maharashtra", workMode: "onsite", desc: "Premier banking, quant risk & fintech engineering internships.", roles: [FIN_ROLE, DS_ROLE, SWE_CORE(), OPS_ROLE] },
  { slug: "airtel", name: "Bharti Airtel (Airtel Digital)", domain: "airtel.in", url: "https://careers.airtel.com/", category: "tata_enterprise", city: "Gurugram", state: "Delhi NCR", workMode: "hybrid", desc: "5G telecom, cloud, and digital consumer platforms.", roles: [BE_ROLE, SWE_CORE(), DS_ROLE, DEVOPS_ROLE, PM_ROLE] },
  { slug: "persistent", name: "Persistent Systems", domain: "persistent.com", url: "https://careers.persistent.com/", category: "tata_enterprise", city: "Pune", state: "Maharashtra", workMode: "hybrid", desc: "Digital engineering, cloud & generative AI partner.", roles: [SWE_CORE(), FS_ROLE, AI_ROLE, DEVOPS_ROLE] },
  { slug: "kpit", name: "KPIT Technologies", domain: "kpit.com", url: "https://www.kpit.com/careers/", category: "tata_enterprise", city: "Pune", state: "Maharashtra", workMode: "onsite", desc: "Software-defined vehicles & autonomous mobility engineering.", roles: [CORE_ENG_ROLE("Autonomous & EV Software Intern", ["Linux"]), AI_ROLE, SWE_CORE(["C++"])] },
  { slug: "itc", name: "ITC Limited", domain: "itcportal.com", url: "https://www.itcportal.com/careers/", category: "tata_enterprise", city: "Kolkata", state: "West Bengal", workMode: "onsite", desc: "Diversified Indian conglomerate with KITES summer internships.", roles: [OPS_ROLE, DS_ROLE, PM_ROLE, FIN_ROLE] },
  { slug: "asian-paints", name: "Asian Paints", domain: "asianpaints.com", url: "https://www.asianpaints.com/more/careers.html", category: "tata_enterprise", city: "Mumbai", state: "Maharashtra", workMode: "onsite", desc: "Supply chain, analytics & digital manufacturing internships.", roles: [DS_ROLE, OPS_ROLE, CORE_ENG_ROLE("Process & Industrial Engineering Intern", []), PM_ROLE] },

  // ================= GLOBAL TECH (INDIA) =================
  { slug: "google-india", name: "Google India", domain: "google.com", url: "https://www.google.com/about/careers/applications/students/", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "STEP, SWE, UX & AI Research internships across Bengaluru & Hyderabad.", roles: BIGTECH_ROLES() },
  { slug: "microsoft-india", name: "Microsoft India", domain: "microsoft.com", url: "https://careers.microsoft.com/students/us/en", category: "bigtech", city: "Hyderabad", state: "Telangana", workMode: "hybrid", desc: "University internships across Azure, AI, Security & Microsoft 365.", roles: BIGTECH_ROLES() },
  { slug: "amazon-india", name: "Amazon India", domain: "amazon.jobs", url: "https://www.amazon.jobs/en/teams/internships-for-students", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "SDE, ML, Business Analyst & Operations internships pan-India.", roles: BIGTECH_ROLES() },
  { slug: "adobe-india", name: "Adobe India", domain: "adobe.com", url: "https://www.adobe.com/careers/university.html", category: "bigtech", city: "Noida", state: "Delhi NCR", workMode: "hybrid", desc: "SheCodes, Research & Product Engineering internships in Noida/Bengaluru.", roles: [SWE_CORE(["C++"]), AI_ROLE, FE_ROLE, UX_ROLE, DS_ROLE, RESEARCH_FELLOW("Generative Media AI", ["PyTorch"])] },
  { slug: "nvidia-india", name: "NVIDIA India", domain: "nvidia.com", url: "https://www.nvidia.com/en-us/about-nvidia/careers/university-recruiting/", category: "bigtech", city: "Pune", state: "Maharashtra", workMode: "hybrid", desc: "GPU systems, CUDA, autonomous driving & AI research internships.", roles: [AI_ROLE, CORE_ENG_ROLE("CUDA & GPU Systems Intern", ["CUDA", "Linux"]), SWE_CORE(["C++"]), RESEARCH_FELLOW("Deep Learning Acceleration", ["CUDA", "PyTorch"]), DEVOPS_ROLE] },
  { slug: "atlassian-india", name: "Atlassian India", domain: "atlassian.com", url: "https://www.atlassian.com/company/careers/students", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "remote", desc: "Distributed-first internships building Jira, Confluence & Rovo.", roles: [SWE_CORE(), FE_ROLE, BE_ROLE, FS_ROLE, UX_ROLE, PM_ROLE] },
  { slug: "salesforce-india", name: "Salesforce India", domain: "salesforce.com", url: "https://careers.salesforce.com/en/university/", category: "bigtech", city: "Hyderabad", state: "Telangana", workMode: "hybrid", desc: "Futureforce university internships in Cloud, AI & CRM engineering.", roles: [SWE_CORE(), FS_ROLE, AI_ROLE, DS_ROLE, DEVOPS_ROLE, SEC_ROLE] },
  { slug: "oracle-india", name: "Oracle India", domain: "oracle.com", url: "https://www.oracle.com/in/careers/students-grads/", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "OCI Cloud, Database internals & Enterprise Applications.", roles: [SWE_CORE(["C++"]), BE_ROLE, DEVOPS_ROLE, DS_ROLE, AI_ROLE] },
  { slug: "sap-india", name: "SAP Labs India", domain: "sap.com", url: "https://jobs.sap.com/content/Students/", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "SAP Scholar & early talent internships in Bengaluru & Gurugram.", roles: [SWE_CORE(), AI_ROLE, FS_ROLE, DS_ROLE, UX_ROLE, DEVOPS_ROLE] },
  { slug: "ibm-india", name: "IBM India", domain: "ibm.com", url: "https://www.ibm.com/in-en/careers/internships", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "IBM Research, Hybrid Cloud, AI & Quantum student internships.", roles: [SWE_CORE(), AI_ROLE, DS_ROLE, DEVOPS_ROLE, SEC_ROLE, RESEARCH_FELLOW("Enterprise AI & Quantum", ["Python"])] },
  { slug: "intel-india", name: "Intel India", domain: "intel.com", url: "https://jobs.intel.com/en/student-programs", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "Silicon validation, compiler, firmware & AI software internships.", roles: [CORE_ENG_ROLE("VLSI & Silicon Validation Intern", []), CORE_ENG_ROLE("Firmware & BIOS Intern", ["Linux"]), AI_ROLE, SWE_CORE(["C++"])] },
  { slug: "qualcomm-india", name: "Qualcomm India", domain: "qualcomm.com", url: "https://www.qualcomm.com/company/careers/internships-and-early-in-career-opportunities", category: "bigtech", city: "Hyderabad", state: "Telangana", workMode: "onsite", desc: "5G modems, Snapdragon AI, DSP & embedded software engineering.", roles: [CORE_ENG_ROLE("Embedded Systems & Modem Intern", ["Linux"]), AI_ROLE, SWE_CORE(["C++"]), SEC_ROLE] },
  { slug: "uber-india", name: "Uber India", domain: "uber.com", url: "https://www.uber.com/us/en/careers/teams/university/", category: "bigtech", city: "Hyderabad", state: "Telangana", workMode: "hybrid", desc: "Real-time maps, dispatch systems & mobility platform engineering.", roles: [SWE_CORE(["Go"]), BE_ROLE, AI_ROLE, DS_ROLE, MOB_ROLE] },
  { slug: "goldman-india", name: "Goldman Sachs India", domain: "goldmansachs.com", url: "https://www.goldmansachs.com/careers/students/", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "Summer Analyst & Engineering internships in Bengaluru & Hyderabad.", roles: [FIN_ROLE, SWE_CORE(["Java"]), DS_ROLE, AI_ROLE, SEC_ROLE] },
  { slug: "jpmorgan-india", name: "JPMorgan Chase India", domain: "jpmorgan.com", url: "https://careers.jpmorgan.com/global/en/students/programs", category: "bigtech", city: "Mumbai", state: "Maharashtra", workMode: "hybrid", desc: "Code for Good & SEP internships across Mumbai, Bengaluru & Hyderabad.", roles: [SWE_CORE(["Java"]), FIN_ROLE, DS_ROLE, AI_ROLE, SEC_ROLE, DEVOPS_ROLE] },
  { slug: "morgan-stanley-india", name: "Morgan Stanley India", domain: "morganstanley.com", url: "https://www.morganstanley.com/people-opportunities/students-graduates", category: "bigtech", city: "Mumbai", state: "Maharashtra", workMode: "hybrid", desc: "Technology & Quantitative Finance analyst internships.", roles: [SWE_CORE(["Java"]), FIN_ROLE, DS_ROLE, DEVOPS_ROLE] },
  { slug: "samsung-india", name: "Samsung R&D India (SRI-B)", domain: "samsung.com", url: "https://research.samsung.com/careers", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "On-device AI, camera systems, 5G & Android R&D in Bengaluru/Noida.", roles: [AI_ROLE, MOB_ROLE, CORE_ENG_ROLE("Embedded & IoT R&D Intern", ["Linux"]), SWE_CORE(["C++"])] },
  { slug: "ti-india", name: "Texas Instruments India", domain: "ti.com", url: "https://careers.ti.com/students-and-recent-grads/", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "Analog/Digital IC design, DSP & embedded software internships.", roles: [CORE_ENG_ROLE("Analog & Digital Design Intern", []), CORE_ENG_ROLE("Embedded Software Intern", ["C"]), SWE_CORE(["C++"])] },
  { slug: "walmart-india", name: "Walmart Global Tech India", domain: "walmart.com", url: "https://careers.walmart.com/students", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "Retail scale cloud, AI, supply chain & data engineering.", roles: [SWE_CORE(), BE_ROLE, FE_ROLE, AI_ROLE, DS_ROLE, DEVOPS_ROLE] },
  { slug: "paypal-india", name: "PayPal India", domain: "paypal.com", url: "https://careers.pypl.com/home/", category: "bigtech", city: "Chennai", state: "Tamil Nadu", workMode: "hybrid", desc: "Global payments, fraud ML & distributed web engineering.", roles: [SWE_CORE(), BE_ROLE, AI_ROLE, DS_ROLE, SEC_ROLE] },
  { slug: "cisco-india", name: "Cisco India", domain: "cisco.com", url: "https://jobs.cisco.com/jobs/SearchJobs/intern", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "Networking, Webex, cloud security & SRE internships.", roles: [SWE_CORE(), SEC_ROLE, DEVOPS_ROLE, CORE_ENG_ROLE("Networking Systems Intern", ["Linux"])] },
  { slug: "intuit-india", name: "Intuit India", domain: "intuit.com", url: "https://www.intuit.com/careers/programs/students/", category: "bigtech", city: "Bengaluru", state: "Karnataka", workMode: "hybrid", desc: "AI-driven financial products & full-stack engineering.", roles: [SWE_CORE(), FS_ROLE, AI_ROLE, DS_ROLE, UX_ROLE] },
  { slug: "deloitte-india", name: "Deloitte India", domain: "deloitte.com", url: "https://www2.deloitte.com/in/en/careers/students.html", category: "bigtech", city: "Hyderabad", state: "Telangana", workMode: "hybrid", desc: "Consulting, Cloud, Risk Advisory & Data Analytics internships.", roles: [DS_ROLE, OPS_ROLE, FIN_ROLE, SEC_ROLE, SWE_CORE()] },
  { slug: "ey-india", name: "EY India", domain: "ey.com", url: "https://www.ey.com/en_in/careers/students", category: "bigtech", city: "Gurugram", state: "Delhi NCR", workMode: "hybrid", desc: "Assurance, Tech Consulting, AI & Strategy student roles.", roles: [DS_ROLE, FIN_ROLE, OPS_ROLE, SEC_ROLE] },
  { slug: "pwc-india", name: "PwC India", domain: "pwc.in", url: "https://www.pwc.in/careers.html", category: "bigtech", city: "Kolkata", state: "West Bengal", workMode: "hybrid", desc: "Digital transformation, analytics & advisory internships.", roles: [DS_ROLE, FIN_ROLE, OPS_ROLE, SWE_CORE()] },
  { slug: "kpmg-india", name: "KPMG India", domain: "kpmg.com", url: "https://kpmg.com/in/en/home/careers.html", category: "bigtech", city: "Gurugram", state: "Delhi NCR", workMode: "hybrid", desc: "Risk, forensic tech, data & management consulting internships.", roles: [DS_ROLE, FIN_ROLE, OPS_ROLE, SEC_ROLE] },

  // ================= IITs & IISc =================
  { slug: "iisc-bengaluru", name: "IISc Bengaluru", domain: "iisc.ac.in", url: "https://iisc.ac.in/admissions/short-term-program/", category: "iit", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "India's top research institute — CS, AI, Robotics & Sciences.", roles: IIT_ROLES() },
  { slug: "iit-bombay", name: "IIT Bombay", domain: "iitb.ac.in", url: "https://www.ircc.iitb.ac.in/IRCC-Webpage/rnd/HRMSLoginPage.jsp", category: "iit", city: "Mumbai", state: "Maharashtra", workMode: "onsite", desc: "Premier research & summer internship program (IRCC / FOSSEE).", roles: IIT_ROLES() },
  { slug: "iit-delhi", name: "IIT Delhi", domain: "iitd.ac.in", url: "https://home.iitd.ac.in/summer-research-fellowship.php", category: "iit", city: "New Delhi", state: "Delhi NCR", workMode: "onsite", desc: "SRFP summer research fellowships across CS, EE, Mech & AI.", roles: IIT_ROLES() },
  { slug: "iit-madras", name: "IIT Madras", domain: "iitm.ac.in", url: "https://sfp.iitm.ac.in/", category: "iit", city: "Chennai", state: "Tamil Nadu", workMode: "onsite", desc: "Official Summer Fellowship Programme (SFP) for external students.", roles: IIT_ROLES() },
  { slug: "iit-kanpur", name: "IIT Kanpur", domain: "iitk.ac.in", url: "https://surge.iitk.ac.in/", category: "iit", city: "Kanpur", state: "Uttar Pradesh", workMode: "onsite", desc: "SURGE official summer undergraduate research internship.", roles: IIT_ROLES() },
  { slug: "iit-kharagpur", name: "IIT Kharagpur", domain: "iitkgp.ac.in", url: "https://www.iitkgp.ac.in/", category: "iit", city: "Kharagpur", state: "West Bengal", workMode: "onsite", desc: "Research internships across Computing, Engineering & Sciences.", roles: IIT_ROLES() },
  { slug: "iit-roorkee", name: "IIT Roorkee", domain: "iitr.ac.in", url: "https://spark.iitr.ac.in/", category: "iit", city: "Roorkee", state: "Uttarakhand", workMode: "onsite", desc: "SPARK official summer research internship program.", roles: IIT_ROLES() },
  { slug: "iit-guwahati", name: "IIT Guwahati", domain: "iitg.ac.in", url: "https://www.iitg.ac.in/cse/summerinternship/", category: "iit", city: "Guwahati", state: "Assam", workMode: "onsite", desc: "Departmental summer internships in CSE, ECE, Design & Bio.", roles: IIT_ROLES() },
  { slug: "iit-hyderabad", name: "IIT Hyderabad", domain: "iith.ac.in", url: "https://iith.ac.in/research/internships/", category: "iit", city: "Hyderabad", state: "Telangana", workMode: "onsite", desc: "SURE summer research internships in AI, Systems & Materials.", roles: IIT_ROLES() },
  { slug: "iit-bhu", name: "IIT (BHU) Varanasi", domain: "iitbhu.ac.in", url: "https://www.iitbhu.ac.in/", category: "iit", city: "Varanasi", state: "Uttar Pradesh", workMode: "onsite", desc: "Summer research projects across Engineering & Data Science.", roles: IIT_ROLES() },
  { slug: "iit-indore", name: "IIT Indore", domain: "iiti.ac.in", url: "https://www.iiti.ac.in/", category: "iit", city: "Indore", state: "Madhya Pradesh", workMode: "onsite", desc: "Undergraduate research internships in AI, Astronomy & Systems.", roles: IIT_ROLES() },
  { slug: "iit-gandhinagar", name: "IIT Gandhinagar", domain: "iitgn.ac.in", url: "https://srip.iitgn.ac.in/", category: "iit", city: "Gandhinagar", state: "Gujarat", workMode: "onsite", desc: "SRIP official Summer Research Internship Program.", roles: IIT_ROLES() },
  { slug: "iit-ropar", name: "IIT Ropar", domain: "iitrpr.ac.in", url: "https://www.iitrpr.ac.in/", category: "iit", city: "Ropar", state: "Punjab", workMode: "onsite", desc: "Summer research fellowships in IoT, AI & Core Engineering.", roles: NIT_ROLES() },
  { slug: "iit-patna", name: "IIT Patna", domain: "iitp.ac.in", url: "https://www.iitp.ac.in/", category: "iit", city: "Patna", state: "Bihar", workMode: "onsite", desc: "NLP, AI & Core Engineering student research internships.", roles: NIT_ROLES() },
  { slug: "iit-mandi", name: "IIT Mandi", domain: "iitmandi.ac.in", url: "https://www.iitmandi.ac.in/", category: "iit", city: "Mandi", state: "Himachal Pradesh", workMode: "onsite", desc: "Himalayan campus research internships in AI, Robotics & Energy.", roles: NIT_ROLES() },
  { slug: "iit-jodhpur", name: "IIT Jodhpur", domain: "iitj.ac.in", url: "https://www.iitj.ac.in/", category: "iit", city: "Jodhpur", state: "Rajasthan", workMode: "onsite", desc: "Research internships in AI, Computer Vision & Systems.", roles: NIT_ROLES() },
  { slug: "iit-bhubaneswar", name: "IIT Bhubaneswar", domain: "iitbbs.ac.in", url: "https://webapps.iitbbs.ac.in/internship-application/", category: "iit", city: "Bhubaneswar", state: "Odisha", workMode: "onsite", desc: "Official summer & winter internship portal for external students.", roles: NIT_ROLES() },
  { slug: "iit-dhanbad", name: "IIT (ISM) Dhanbad", domain: "iitism.ac.in", url: "https://www.iitism.ac.in/", category: "iit", city: "Dhanbad", state: "Jharkhand", workMode: "onsite", desc: "SRIP fellowships in Earth Sciences, Mining, AI & Computing.", roles: NIT_ROLES() },
  { slug: "iit-tirupati", name: "IIT Tirupati", domain: "iittp.ac.in", url: "https://www.iittp.ac.in/", category: "iit", city: "Tirupati", state: "Andhra Pradesh", workMode: "onsite", desc: "Summer research programs across CS, EE & Civil Engineering.", roles: NIT_ROLES() },
  { slug: "iit-palakkad", name: "IIT Palakkad", domain: "iitpkd.ac.in", url: "https://sun.iitpkd.ac.in/", category: "iit", city: "Palakkad", state: "Kerala", workMode: "onsite", desc: "Official summer internship program across engineering branches.", roles: NIT_ROLES() },
  { slug: "iit-goa", name: "IIT Goa", domain: "iitgoa.ac.in", url: "https://iitgoa.ac.in/", category: "iit", city: "Panaji", state: "Goa", workMode: "onsite", desc: "Computing, math & engineering summer internships.", roles: NIT_ROLES() },
  { slug: "iit-bhilai", name: "IIT Bhilai", domain: "iitbhilai.ac.in", url: "https://www.iitbhilai.ac.in/", category: "iit", city: "Bhilai", state: "Chhattisgarh", workMode: "onsite", desc: "Undergraduate research internships in AI & Systems.", roles: NIT_ROLES() },
  { slug: "iit-jammu", name: "IIT Jammu", domain: "iitjammu.ac.in", url: "https://www.iitjammu.ac.in/", category: "iit", city: "Jammu", state: "Jammu and Kashmir", workMode: "onsite", desc: "RISE summer research internships across CS, EE & Mech.", roles: NIT_ROLES() },

  // ================= NITs & IIITs =================
  { slug: "nit-trichy", name: "NIT Tiruchirappalli", domain: "nitt.edu", url: "https://www.nitt.edu/", category: "nit", city: "Trichy", state: "Tamil Nadu", workMode: "onsite", desc: "Top NIT offering summer research & departmental internships.", roles: NIT_ROLES() },
  { slug: "nitk-surathkal", name: "NITK Surathkal", domain: "nitk.ac.in", url: "https://www.nitk.ac.in/", category: "nit", city: "Surathkal", state: "Karnataka", workMode: "onsite", desc: "Coastal Karnataka premier NIT — CS, AI, ECE & Marine research.", roles: NIT_ROLES() },
  { slug: "nit-warangal", name: "NIT Warangal", domain: "nitw.ac.in", url: "https://www.nitw.ac.in/", category: "nit", city: "Warangal", state: "Telangana", workMode: "onsite", desc: "Research & project internships across engineering disciplines.", roles: NIT_ROLES() },
  { slug: "nit-calicut", name: "NIT Calicut", domain: "nitc.ac.in", url: "https://nitc.ac.in/", category: "nit", city: "Calicut", state: "Kerala", workMode: "onsite", desc: "Summer research internships in CS, ECE, Architecture & Mech.", roles: NIT_ROLES() },
  { slug: "nit-rourkela", name: "NIT Rourkela", domain: "nitrkl.ac.in", url: "https://www.nitrkl.ac.in/", category: "nit", city: "Rourkela", state: "Odisha", workMode: "onsite", desc: "Official SIP summer internship programme for B.Tech/M.Tech.", roles: NIT_ROLES() },
  { slug: "mnnit-allahabad", name: "MNNIT Allahabad", domain: "mnnit.ac.in", url: "https://www.mnnit.ac.in/", category: "nit", city: "Prayagraj", state: "Uttar Pradesh", workMode: "onsite", desc: "Summer training & research internships in CS & Electronics.", roles: NIT_ROLES() },
  { slug: "vnit-nagpur", name: "VNIT Nagpur", domain: "vnit.ac.in", url: "https://vnit.ac.in/", category: "nit", city: "Nagpur", state: "Maharashtra", workMode: "onsite", desc: "Research internships across Engineering, Physics & CS.", roles: NIT_ROLES() },
  { slug: "mnit-jaipur", name: "MNIT Jaipur", domain: "mnit.ac.in", url: "https://www.mnit.ac.in/", category: "nit", city: "Jaipur", state: "Rajasthan", workMode: "onsite", desc: "Student summer research fellowships in CS, Civil & Renewable.", roles: NIT_ROLES() },
  { slug: "nit-kurukshetra", name: "NIT Kurukshetra", domain: "nitkkr.ac.in", url: "https://nitkkr.ac.in/", category: "nit", city: "Kurukshetra", state: "Haryana", workMode: "onsite", desc: "Summer training & project internships across core branches.", roles: NIT_ROLES() },
  { slug: "nit-durgapur", name: "NIT Durgapur", domain: "nitdgp.ac.in", url: "https://nitdgp.ac.in/", category: "nit", city: "Durgapur", state: "West Bengal", workMode: "onsite", desc: "Departmental research internships in CS, ECE & Biotech.", roles: NIT_ROLES() },
  { slug: "nit-silchar", name: "NIT Silchar", domain: "nits.ac.in", url: "https://www.nits.ac.in/", category: "nit", city: "Silchar", state: "Assam", workMode: "onsite", desc: "Summer internships in Northeast India's top NIT.", roles: NIT_ROLES() },
  { slug: "nit-jamshedpur", name: "NIT Jamshedpur", domain: "nitjsr.ac.in", url: "https://www.nitjsr.ac.in/", category: "nit", city: "Jamshedpur", state: "Jharkhand", workMode: "onsite", desc: "Engineering research & software internships.", roles: NIT_ROLES() },
  { slug: "nit-hamirpur", name: "NIT Hamirpur", domain: "nith.ac.in", url: "https://nith.ac.in/", category: "nit", city: "Hamirpur", state: "Himachal Pradesh", workMode: "onsite", desc: "Summer project fellowships across CS, EE & Architecture.", roles: NIT_ROLES() },
  { slug: "nit-jalandhar", name: "NIT Jalandhar", domain: "nitj.ac.in", url: "https://www.nitj.ac.in/", category: "nit", city: "Jalandhar", state: "Punjab", workMode: "onsite", desc: "Student training & core engineering internships.", roles: NIT_ROLES() },
  { slug: "nit-raipur", name: "NIT Raipur", domain: "nitrr.ac.in", url: "https://www.nitrr.ac.in/", category: "nit", city: "Raipur", state: "Chhattisgarh", workMode: "onsite", desc: "Summer research internships in IT, CS & Core branches.", roles: NIT_ROLES() },
  { slug: "nit-srinagar", name: "NIT Srinagar", domain: "nitsri.ac.in", url: "https://nitsri.ac.in/", category: "nit", city: "Srinagar", state: "Jammu and Kashmir", workMode: "onsite", desc: "Academic summer research internships across departments.", roles: NIT_ROLES() },
  { slug: "nit-patna", name: "NIT Patna", domain: "nitp.ac.in", url: "https://www.nitp.ac.in/", category: "nit", city: "Patna", state: "Bihar", workMode: "onsite", desc: "Research & project internships in CS, ECE & Civil.", roles: NIT_ROLES() },
  { slug: "svnit-surat", name: "SVNIT Surat", domain: "svnit.ac.in", url: "https://www.svnit.ac.in/", category: "nit", city: "Surat", state: "Gujarat", workMode: "onsite", desc: "Departmental research internships in CS, AI & Chemical.", roles: NIT_ROLES() },
  { slug: "manit-bhopal", name: "MANIT Bhopal", domain: "manit.ac.in", url: "https://www.manit.ac.in/", category: "nit", city: "Bhopal", state: "Madhya Pradesh", workMode: "onsite", desc: "Summer research & engineering fellowships.", roles: NIT_ROLES() },
  { slug: "nit-agartala", name: "NIT Agartala", domain: "nita.ac.in", url: "https://www.nita.ac.in/", category: "nit", city: "Agartala", state: "Tripura", workMode: "onsite", desc: "Summer engineering & computing internships.", roles: NIT_ROLES() },
  { slug: "nit-meghalaya", name: "NIT Meghalaya", domain: "nitm.ac.in", url: "https://www.nitm.ac.in/", category: "nit", city: "Shillong", state: "Meghalaya", workMode: "onsite", desc: "Research internships in Shillong.", roles: NIT_ROLES() },
  { slug: "nit-goa", name: "NIT Goa", domain: "nitgoa.ac.in", url: "https://www.nitgoa.ac.in/", category: "nit", city: "Panaji", state: "Goa", workMode: "onsite", desc: "Summer internships in CS, EEE & ECE.", roles: NIT_ROLES() },
  { slug: "nit-puducherry", name: "NIT Puducherry", domain: "nitpy.ac.in", url: "https://www.nitpy.ac.in/", category: "nit", city: "Puducherry", state: "Puducherry", workMode: "onsite", desc: "Summer research projects across engineering branches.", roles: NIT_ROLES() },
  { slug: "iiit-hyderabad", name: "IIIT Hyderabad", domain: "iiit.ac.in", url: "https://www.iiit.ac.in/", category: "nit", city: "Hyderabad", state: "Telangana", workMode: "onsite", desc: "World-renowned CVIT, LTRC & AI research internships.", roles: IIT_ROLES() },
  { slug: "iiit-allahabad", name: "IIIT Allahabad", domain: "iiita.ac.in", url: "https://www.iiita.ac.in/", category: "nit", city: "Prayagraj", state: "Uttar Pradesh", workMode: "onsite", desc: "Summer internships in IT, ML & Cybersecurity.", roles: NIT_ROLES() },
  { slug: "iiit-bangalore", name: "IIIT Bangalore", domain: "iiitb.ac.in", url: "https://www.iiitb.ac.in/", category: "nit", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "Data Science, AI & Digital Public Infrastructure internships.", roles: NIT_ROLES() },
  { slug: "iiit-delhi", name: "IIIT Delhi", domain: "iiitd.ac.in", url: "https://www.iiitd.ac.in/", category: "nit", city: "New Delhi", state: "Delhi NCR", workMode: "onsite", desc: "Summer research internships in AI, Privacy & Computational Bio.", roles: IIT_ROLES() },
  { slug: "iiitm-gwalior", name: "ABV-IIITM Gwalior", domain: "iiitm.ac.in", url: "https://www.iiitm.ac.in/", category: "nit", city: "Gwalior", state: "Madhya Pradesh", workMode: "onsite", desc: "Summer internships in IT, AI & Management.", roles: NIT_ROLES() },
  { slug: "iiitdm-jabalpur", name: "IIITDM Jabalpur", domain: "iiitdmj.ac.in", url: "https://www.iiitdmj.ac.in/", category: "nit", city: "Jabalpur", state: "Madhya Pradesh", workMode: "onsite", desc: "Design, Manufacturing & Software internships.", roles: NIT_ROLES() },

  // ================= GOVT, PSU & NATIONAL RESEARCH =================
  { slug: "isro", name: "ISRO", domain: "isro.gov.in", url: "https://www.isro.gov.in/Careers.html", category: "govt", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "Indian Space Research Organisation official student internships (VSSC/SAC/NRSC).", roles: [RESEARCH_FELLOW("Spacecraft & Remote Sensing", ["Python"]), CORE_ENG_ROLE("Avionics & Embedded Intern", ["C"]), AI_ROLE, DS_ROLE] },
  { slug: "drdo", name: "DRDO", domain: "drdo.gov.in", url: "https://www.drdo.gov.in/drdo/careers", category: "govt", city: "New Delhi", state: "Delhi NCR", workMode: "onsite", desc: "Defence Research & Development Organisation student project training.", roles: [CORE_ENG_ROLE("Defence Electronics & Radar Intern", ["C"]), AI_ROLE, SEC_ROLE, RESEARCH_FELLOW("Materials & Propulsion", ["Python"])] },
  { slug: "aicte-portal", name: "AICTE National Portal", domain: "aicte-india.org", url: "https://internship.aicte-india.org/", category: "govt", city: "Pan-India", state: "Delhi NCR", workMode: "remote", desc: "Government of India verified internship portal across ministries & PSUs.", roles: [SWE_CORE(), DS_ROLE, FS_ROLE, AI_ROLE, OPS_ROLE, CORE_ENG_ROLE("Smart Cities & Civil Intern", [])] },
  { slug: "barc", name: "BARC", domain: "barc.gov.in", url: "https://www.barc.gov.in/student/index.html", category: "govt", city: "Mumbai", state: "Maharashtra", workMode: "onsite", desc: "Bhabha Atomic Research Centre official student project training.", roles: [RESEARCH_FELLOW("Nuclear Physics & Computing", ["C++"]), CORE_ENG_ROLE("Instrumentation & Control Intern", ["C"])] },
  { slug: "niti-aayog", name: "NITI Aayog", domain: "niti.gov.in", url: "https://workforindia.niti.gov.in/intern/InternshipEntry/homepage.aspx", category: "govt", city: "New Delhi", state: "Delhi NCR", workMode: "onsite", desc: "Official Government of India policy & data research internships.", roles: [DS_ROLE, OPS_ROLE, FIN_ROLE, RESEARCH_FELLOW("Public Policy & Economics", ["Excel"])] },
  { slug: "rbi", name: "Reserve Bank of India (RBI)", domain: "rbi.org.in", url: "https://opportunities.rbi.org.in/", category: "govt", city: "Mumbai", state: "Maharashtra", workMode: "onsite", desc: "RBI official summer internship for finance, economics & data students.", roles: [FIN_ROLE, DS_ROLE, OPS_ROLE] },
  { slug: "sebi", name: "SEBI", domain: "sebi.gov.in", url: "https://www.sebi.gov.in/careers.html", category: "govt", city: "Mumbai", state: "Maharashtra", workMode: "onsite", desc: "Securities & Exchange Board of India student internships.", roles: [FIN_ROLE, DS_ROLE, OPS_ROLE] },
  { slug: "csir", name: "CSIR Labs India", domain: "csir.res.in", url: "https://www.csir.res.in/en/career-opportunities", category: "govt", city: "New Delhi", state: "Delhi NCR", workMode: "onsite", desc: "37 national laboratories offering student research internships.", roles: [RESEARCH_FELLOW("Biotech, Chemistry & Energy", ["Python"]), AI_ROLE, DS_ROLE] },
  { slug: "cdac", name: "C-DAC", domain: "cdac.in", url: "https://www.cdac.in/index.aspx?id=current_jobs", category: "govt", city: "Pune", state: "Maharashtra", workMode: "onsite", desc: "High-performance computing, cyber security & Indian language AI.", roles: [CORE_ENG_ROLE("HPC & Supercomputing Intern", ["Linux"]), SEC_ROLE, AI_ROLE, SWE_CORE()] },
  { slug: "ntpc", name: "NTPC Limited", domain: "ntpc.co.in", url: "https://careers.ntpc.co.in/", category: "govt", city: "New Delhi", state: "Delhi NCR", workMode: "onsite", desc: "India's largest power utility offering industrial training internships.", roles: [CORE_ENG_ROLE("Electrical & Power Plant Intern", []), OPS_ROLE, DS_ROLE] },
  { slug: "ongc", name: "ONGC", domain: "ongcindia.com", url: "https://ongcindia.com/web/eng/career", category: "govt", city: "Dehradun", state: "Uttarakhand", workMode: "onsite", desc: "Maharatna PSU offering summer training across India.", roles: [CORE_ENG_ROLE("Petroleum & Mechanical Intern", []), DS_ROLE, OPS_ROLE] },
  { slug: "iocl", name: "IndianOil (IOCL)", domain: "iocl.com", url: "https://iocl.com/latest-job-opening", category: "govt", city: "New Delhi", state: "Delhi NCR", workMode: "onsite", desc: "Energy Maharatna PSU student vocational training.", roles: [CORE_ENG_ROLE("Chemical & Process Engineering Intern", []), OPS_ROLE] },
  { slug: "bhel", name: "BHEL", domain: "bhel.com", url: "https://careers.bhel.in/", category: "govt", city: "New Delhi", state: "Delhi NCR", workMode: "onsite", desc: "Heavy electricals PSU industrial internships.", roles: [CORE_ENG_ROLE("Power & Manufacturing Intern", []), SWE_CORE()] },
  { slug: "bel", name: "Bharat Electronics (BEL)", domain: "bel-india.in", url: "https://bel-india.in/careers/", category: "govt", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "Navratna defence electronics PSU training & internships.", roles: [CORE_ENG_ROLE("Defence Electronics Intern", ["C"]), SWE_CORE()] },
  { slug: "hal", name: "Hindustan Aeronautics (HAL)", domain: "hal-india.co.in", url: "https://hal-india.co.in/careers", category: "govt", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "Aerospace & aviation PSU engineering training.", roles: [CORE_ENG_ROLE("Aerospace & Avionics Intern", []), CORE_ENG_ROLE("Mechanical Design Intern", [])] },
  { slug: "meity", name: "MeitY Digital India", domain: "meity.gov.in", url: "https://www.meity.gov.in/schemes", category: "govt", city: "New Delhi", state: "Delhi NCR", workMode: "hybrid", desc: "Official Digital India Internship Scheme (paid govt fellowship).", roles: [SWE_CORE(), AI_ROLE, SEC_ROLE, DS_ROLE, OPS_ROLE] },
  { slug: "mygov", name: "MyGov India", domain: "mygov.in", url: "https://www.mygov.in/work-at-mygov/", category: "govt", city: "New Delhi", state: "Delhi NCR", workMode: "hybrid", desc: "Citizen engagement, design, tech & data fellowships.", roles: [FS_ROLE, UX_ROLE, DS_ROLE, OPS_ROLE] },
  { slug: "nic", name: "National Informatics Centre", domain: "nic.in", url: "https://www.nic.in/careers/", category: "govt", city: "New Delhi", state: "Delhi NCR", workMode: "onsite", desc: "E-governance platforms, cloud & cybersecurity across all states.", roles: [SWE_CORE(), DEVOPS_ROLE, SEC_ROLE, DS_ROLE] },
  { slug: "bits-pilani", name: "BITS Pilani", domain: "bits-pilani.ac.in", url: "https://www.bits-pilani.ac.in/", category: "iit", city: "Pilani", state: "Rajasthan", workMode: "onsite", desc: "Research internships across Pilani, Goa & Hyderabad campuses.", roles: NIT_ROLES() },
  { slug: "nit-chandigarh", name: "PEC Chandigarh", domain: "pec.ac.in", url: "https://pec.ac.in/", category: "nit", city: "Chandigarh", state: "Chandigarh", workMode: "onsite", desc: "Premier North India engineering institute research internships.", roles: NIT_ROLES() },
  { slug: "northeastern-assam", name: "Tezpur University", domain: "tezu.ernet.in", url: "https://www.tezu.ernet.in/", category: "nit", city: "Guwahati", state: "Assam", workMode: "onsite", desc: "Central university research fellowships in CS & Sciences.", roles: [RESEARCH_FELLOW("Computer Science & NLP", ["Python"]), RESEARCH_FELLOW("Renewable Energy", [])] },
  { slug: "cuh-shillong", name: "IIM Shillong", domain: "iimshillong.ac.in", url: "https://www.iimshillong.ac.in/", category: "govt", city: "Shillong", state: "Meghalaya", workMode: "onsite", desc: "Business strategy & analytics summer fellowships.", roles: [OPS_ROLE, DS_ROLE, FIN_ROLE] },
  { slug: "iim-ahmedabad", name: "IIM Ahmedabad", domain: "iima.ac.in", url: "https://www.iima.ac.in/", category: "govt", city: "Ahmedabad", state: "Gujarat", workMode: "onsite", desc: "Research assistantships in Economics, Data & Management.", roles: [FIN_ROLE, DS_ROLE, OPS_ROLE] },
  { slug: "iim-bangalore", name: "IIM Bangalore", domain: "iimb.ac.in", url: "https://www.iimb.ac.in/", category: "govt", city: "Bengaluru", state: "Karnataka", workMode: "onsite", desc: "Public policy, analytics & strategy internships.", roles: [DS_ROLE, FIN_ROLE, OPS_ROLE] },
  { slug: "iim-calcutta", name: "IIM Calcutta", domain: "iimcal.ac.in", url: "https://www.iimcal.ac.in/", category: "govt", city: "Kolkata", state: "West Bengal", workMode: "onsite", desc: "Finance, quantitative analytics & management research.", roles: [FIN_ROLE, DS_ROLE, OPS_ROLE] },
];

export function buildIndiaCatalogCompanies(): Company[] {
  const now = new Date().toISOString();
  return INDIA_ORG_CATALOG.map((org) => ({
    id: `in_co_${org.slug}`,
    slug: org.slug,
    name: org.name,
    logo_url: null,
    ats_type: "greenhouse" as const,
    board_token: org.slug,
    official_domain: org.domain,
    description: `${org.desc} (${org.city}, ${org.state})`,
    enabled: true,
    last_sync: now,
    health: "healthy" as const,
    health_message: "Official career / fellowship portal",
    consecutive_failures: 0,
    created_at: now,
  }));
}

export function buildIndiaCatalogInternships(): Internship[] {
  const now = Date.now();
  const list: Internship[] = [];
  let idx = 0;

  for (const org of INDIA_ORG_CATALOG) {
    for (const r of org.roles) {
      idx++;
      const postedDaysAgo = (idx * 3) % 21;
      const postedAt = new Date(now - postedDaysAgo * 86400000).toISOString();
      const catLabel =
        org.category === "startup"
          ? "Startup / Unicorn"
          : org.category === "tata_enterprise"
          ? "Tata & Indian MNC"
          : org.category === "bigtech"
          ? "Global Tech (India)"
          : org.category === "iit"
          ? "IIT / IISc Fellowship"
          : org.category === "nit"
          ? "NIT / IIIT Program"
          : "Govt / PSU / Research";

      const desc = `${r.title} opportunity at ${org.name} (${org.city}, ${org.state}, India). ${org.desc} Program category: ${catLabel}. Core skills typically evaluated: ${r.skills.join(", ")}. Visit the official ${org.name} portal for current batch openings, exact stipend, and application deadlines — zero registration fees.`;

      list.push({
        id: `in_${org.slug}_${idx}`,
        company_id: `in_co_${org.slug}`,
        company_name: org.name,
        company_slug: org.slug,
        company_domain: org.domain,
        company_logo_url: null,
        source: "demo_seed",
        external_id: `india-${org.slug}-${idx}`,
        title: `${r.title} — ${org.city}`,
        department: catLabel,
        description_text: desc,
        description_html: `<p>${desc}</p><ul><li><strong>Organization:</strong> ${org.name} (${catLabel})</li><li><strong>Location:</strong> ${org.city}, ${org.state}, India (${org.workMode})</li><li><strong>Typical Duration:</strong> ${r.duration}</li><li><strong>Key Skills:</strong> ${r.skills.join(", ")}</li><li><strong>Honesty Notice:</strong> Always confirm live batch dates, eligibility, and stipend directly on the official portal below.</li></ul>`,
        skills_required: r.skills,
        skills_nice_to_have: r.nice ?? [],
        skills_extracted: [...r.skills, ...(r.nice ?? [])],
        domain: r.domain,
        location: `${org.city}, ${org.state}`,
        state: org.state,
        country: "India",
        work_mode: org.workMode,
        paid: r.paid,
        stipend_min: null,
        stipend_max: null,
        stipend_currency: "INR",
        stipend_period: null,
        duration: r.duration,
        eligibility_years: r.years,
        deadline: null,
        posted_at: postedAt,
        source_url: org.url,
        apply_url: org.url,
        status: "live",
        consecutive_misses: 0,
        is_demo_seed: true,
        first_seen: postedAt,
        last_seen: new Date().toISOString(),
        embedding: [],
      });
    }
  }

  return list;
}
