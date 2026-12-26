import type { Company, Internship, WorkMode } from "./types";

interface MegaOrgRow {
  slug: string;
  name: string;
  domain: string;
  url: string;
  cat: "startup" | "tata_enterprise" | "bigtech" | "iit" | "nit" | "govt";
  city: string;
  state: string;
  mode: WorkMode;
  desc: string;
}

// 130+ additional real Indian & global-in-India brands, banks, unicorns, pharma, FMCG,
// manufacturing, universities, IISERs, AIIMS, central ministries, and PSUs!
const EXTRA_ORGS: MegaOrgRow[] = [
  // ---- Fintech, SaaS, Consumer & Deep-Tech Startups ----
  { slug: "bharatpe", name: "BharatPe", domain: "bharatpe.com", url: "https://bharatpe.com/careers", cat: "startup", city: "Gurugram", state: "Delhi NCR", mode: "onsite", desc: "QR payments & merchant lending fintech." },
  { slug: "jupiter", name: "Jupiter Money", domain: "jupiter.money", url: "https://jupiter.money/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Modern digital banking & savings app." },
  { slug: "fi-money", name: "Fi Money", domain: "fi.money", url: "https://fi.money/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Smart money management app for working professionals." },
  { slug: "slice", name: "Slice", domain: "sliceit.com", url: "https://www.sliceit.com/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Payments & modern banking platform." },
  { slug: "khatabook", name: "Khatabook", domain: "khatabook.com", url: "https://khatabook.com/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Digital ledger & SaaS tools for Indian MSMEs." },
  { slug: "upstox", name: "Upstox", domain: "upstox.com", url: "https://upstox.com/careers/", cat: "startup", city: "Mumbai", state: "Maharashtra", mode: "hybrid", desc: "High-scale stock trading & wealth platform." },
  { slug: "angel-one", name: "Angel One", domain: "angelone.in", url: "https://www.angelone.in/careers", cat: "startup", city: "Mumbai", state: "Maharashtra", mode: "hybrid", desc: "Fintech broking & algorithmic trading platform." },
  { slug: "policybazaar", name: "Policybazaar", domain: "policybazaar.com", url: "https://www.policybazaar.com/careers/", cat: "startup", city: "Gurugram", state: "Delhi NCR", mode: "onsite", desc: "India's largest insurtech marketplace." },
  { slug: "acko", name: "ACKO", domain: "acko.com", url: "https://www.acko.com/careers/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Digital-first general insurance platform." },
  { slug: "digit-insurance", name: "Go Digit Insurance", domain: "godigit.com", url: "https://www.godigit.com/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Tech-driven insurtech unicorn." },
  { slug: "cars24", name: "CARS24", domain: "cars24.com", url: "https://www.cars24.com/careers/", cat: "startup", city: "Gurugram", state: "Delhi NCR", mode: "onsite", desc: "Online pre-owned auto marketplace." },
  { slug: "spinny", name: "Spinny", domain: "spinny.com", url: "https://www.spinny.com/careers/", cat: "startup", city: "Gurugram", state: "Delhi NCR", mode: "onsite", desc: "Full-stack used car retail platform." },
  { slug: "blinkit", name: "Blinkit", domain: "blinkit.com", url: "https://blinkit.com/careers", cat: "startup", city: "Gurugram", state: "Delhi NCR", mode: "onsite", desc: "10-minute instant delivery platform." },
  { slug: "bigbasket", name: "BigBasket (Tata)", domain: "bigbasket.com", url: "https://careers.bigbasket.com/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "India's largest online grocery supermarket." },
  { slug: "purplle", name: "Purplle", domain: "purplle.com", url: "https://www.purplle.com/careers", cat: "startup", city: "Mumbai", state: "Maharashtra", mode: "hybrid", desc: "Beauty & personal care e-commerce unicorn." },
  { slug: "mamaearth", name: "Honasa (Mamaearth)", domain: "honasa.in", url: "https://honasa.in/careers", cat: "startup", city: "Gurugram", state: "Delhi NCR", mode: "onsite", desc: "House of D2C consumer brands." },
  { slug: "boat", name: "boAt Lifestyle", domain: "boat-lifestyle.com", url: "https://www.boat-lifestyle.com/pages/careers", cat: "startup", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "Audio wearables & smart consumer electronics." },
  { slug: "noise", name: "Noise", domain: "gonoise.com", url: "https://www.gonoise.com/pages/careers", cat: "startup", city: "Gurugram", state: "Delhi NCR", mode: "onsite", desc: "Connected lifestyle & smartwatch brand." },
  { slug: "myntra", name: "Myntra", domain: "myntra.com", url: "https://careers.myntra.com/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Leading fashion & lifestyle e-commerce platform." },
  { slug: "ajio", name: "AJIO (Reliance)", domain: "ajio.com", url: "https://careers.jio.com/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Digital fashion & lifestyle marketplace." },
  { slug: "makemytrip", name: "MakeMyTrip", domain: "makemytrip.com", url: "https://careers.makemytrip.com/", cat: "startup", city: "Gurugram", state: "Delhi NCR", mode: "hybrid", desc: "India's largest online travel & hospitality company." },
  { slug: "cleartrip", name: "Cleartrip", domain: "cleartrip.com", url: "https://careers.cleartrip.com/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Online flights, hotels & travel platform." },
  { slug: "oyo", name: "OYO", domain: "oyorooms.com", url: "https://www.oyorooms.com/careers/", cat: "startup", city: "Gurugram", state: "Delhi NCR", mode: "hybrid", desc: "Global hospitality & vacation homes tech platform." },
  { slug: "ixigo", name: "ixigo", domain: "ixigo.com", url: "https://www.ixigo.com/about/careers", cat: "startup", city: "Gurugram", state: "Delhi NCR", mode: "hybrid", desc: "AI-first travel & rail booking app." },
  { slug: "rapido", name: "Rapido", domain: "rapido.bike", url: "https://www.rapido.bike/Careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Bike taxi, auto & cab ride-hailing platform." },
  { slug: "porter", name: "Porter", domain: "porter.in", url: "https://porter.in/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Intra-city logistics & goods transport tech." },
  { slug: "shiprocket", name: "Shiprocket", domain: "shiprocket.in", url: "https://www.shiprocket.in/careers/", cat: "startup", city: "New Delhi", state: "Delhi NCR", mode: "hybrid", desc: "E-commerce shipping & logistics enablement SaaS." },
  { slug: "moglix", name: "Moglix", domain: "moglix.com", url: "https://www.moglix.com/careers", cat: "startup", city: "Noida", state: "Delhi NCR", mode: "onsite", desc: "B2B industrial commerce & supply chain unicorn." },
  { slug: "udaan", name: "Udaan", domain: "udaan.com", url: "https://careers.udaan.com/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "B2B trade marketplace serving retailers across India." },
  { slug: "upgrad", name: "upGrad", domain: "upgrad.com", url: "https://www.upgrad.com/careers/", cat: "startup", city: "Mumbai", state: "Maharashtra", mode: "hybrid", desc: "Higher education, AI & upskilling edtech leader." },
  { slug: "scaler", name: "Scaler (InterviewBit)", domain: "scaler.com", url: "https://www.scaler.com/careers/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Tech upskilling & coding education platform." },
  { slug: "unacademy", name: "Unacademy", domain: "unacademy.com", url: "https://unacademy.com/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Online test prep & live learning platform." },
  { slug: "vedantu", name: "Vedantu", domain: "vedantu.com", url: "https://www.vedantu.com/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Live interactive tutoring & edtech platform." },
  { slug: "whatfix", name: "Whatfix", domain: "whatfix.com", url: "https://whatfix.com/careers/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Enterprise digital adoption SaaS platform." },
  { slug: "moengage", name: "MoEngage", domain: "moengage.com", url: "https://www.moengage.com/careers/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Insights-led customer engagement SaaS." },
  { slug: "clevertap", name: "CleverTap", domain: "clevertap.com", url: "https://clevertap.com/careers/", cat: "startup", city: "Mumbai", state: "Maharashtra", mode: "remote", desc: "Mobile marketing & retention analytics cloud." },
  { slug: "hasura", name: "Hasura", domain: "hasura.io", url: "https://hasura.io/careers/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "remote", desc: "Instant GraphQL & federated data APIs." },
  { slug: "appsmith", name: "Appsmith", domain: "appsmith.com", url: "https://www.appsmith.com/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "remote", desc: "Open-source internal tool builder." },
  { slug: "plane", name: "Plane Software", domain: "plane.so", url: "https://plane.so/careers", cat: "startup", city: "Hyderabad", state: "Telangana", mode: "remote", desc: "Open-source project & issue tracking." },
  { slug: "icertis", name: "Icertis", domain: "icertis.com", url: "https://www.icertis.com/careers/", cat: "startup", city: "Pune", state: "Maharashtra", mode: "hybrid", desc: "AI-powered contract intelligence SaaS." },
  { slug: "druva", name: "Druva", domain: "druva.com", url: "https://www.druva.com/about/careers/", cat: "startup", city: "Pune", state: "Maharashtra", mode: "hybrid", desc: "Cloud data protection & cyber resilience SaaS." },
  { slug: "gupshup", name: "Gupshup", domain: "gupshup.io", url: "https://www.gupshup.io/careers", cat: "startup", city: "Mumbai", state: "Maharashtra", mode: "hybrid", desc: "Conversational AI & messaging cloud." },
  { slug: "yellow-ai", name: "Yellow.ai", domain: "yellow.ai", url: "https://yellow.ai/careers/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Autonomous enterprise AI agents." },
  { slug: "sarvam-ai", name: "Sarvam AI", domain: "sarvam.ai", url: "https://www.sarvam.ai/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Full-stack generative AI built for India." },
  { slug: "agnikul", name: "Agnikul Cosmos", domain: "agnikul.in", url: "https://agnikul.in/#/careers", cat: "startup", city: "Chennai", state: "Tamil Nadu", mode: "onsite", desc: "3D-printed rocket engines & launch vehicles." },
  { slug: "skyroot", name: "Skyroot Aerospace", domain: "skyroot.in", url: "https://skyroot.in/careers", cat: "startup", city: "Hyderabad", state: "Telangana", mode: "onsite", desc: "Private space launch vehicles from Hyderabad." },
  { slug: "1mg", name: "Tata 1mg", domain: "1mg.com", url: "https://www.1mg.com/jobs", cat: "startup", city: "Gurugram", state: "Delhi NCR", mode: "hybrid", desc: "India's leading digital healthcare & pharmacy platform." },
  { slug: "pharmeasy", name: "PharmEasy", domain: "pharmeasy.in", url: "https://pharmeasy.in/careers/", cat: "startup", city: "Mumbai", state: "Maharashtra", mode: "hybrid", desc: "Online pharmacy, diagnostics & health tech." },
  { slug: "practo", name: "Practo", domain: "practo.com", url: "https://www.practo.com/company/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Doctor discovery, telehealth & clinic software." },
  { slug: "cultfit", name: "Cure.fit (cult.fit)", domain: "cult.fit", url: "https://www.cult.fit/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Fitness, wellness & sportswear tech." },
  { slug: "dailyhunt", name: "VerSe / Dailyhunt", domain: "dailyhunt.in", url: "https://www.verse.in/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Indic news, content & short-video AI ecosystem." },
  { slug: "hotstar", name: "JioHotstar", domain: "hotstar.com", url: "https://careers.jio.com/", cat: "startup", city: "Mumbai", state: "Maharashtra", mode: "hybrid", desc: "High-concurrency live sports & video streaming." },
  { slug: "bookmyshow", name: "BookMyShow", domain: "bookmyshow.com", url: "https://careers.bookmyshow.com/", cat: "startup", city: "Mumbai", state: "Maharashtra", mode: "hybrid", desc: "Live entertainment & ticketing platform." },
  { slug: "infoedge", name: "Info Edge (Naukri/99acres)", domain: "infoedge.in", url: "https://www.infoedge.in/careers", cat: "startup", city: "Noida", state: "Delhi NCR", mode: "hybrid", desc: "Major Indian internet company operating consumer portals." },
  { slug: "nobroker", name: "NoBroker", domain: "nobroker.in", url: "https://www.nobroker.in/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Broker-free real estate & home services platform." },
  { slug: "housing", name: "Housing.com (REA India)", domain: "housing.com", url: "https://www.reaindia.com/careers/", cat: "startup", city: "Gurugram", state: "Delhi NCR", mode: "hybrid", desc: "PropTech & AI real estate discovery." },
  { slug: "mpl", name: "Mobile Premier League (MPL)", domain: "mpl.live", url: "https://www.mpl.live/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Competitive mobile gaming platform." },
  { slug: "games24x7", name: "Games24x7", domain: "games24x7.com", url: "https://www.games24x7.com/careers/", cat: "startup", city: "Mumbai", state: "Maharashtra", mode: "hybrid", desc: "Data science driven gaming platform." },
  { slug: "polygon", name: "Polygon Labs", domain: "polygon.technology", url: "https://polygon.technology/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "remote", desc: "Ethereum scaling & zero-knowledge infrastructure." },
  { slug: "coindcx", name: "CoinDCX", domain: "coindcx.com", url: "https://coindcx.com/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "remote", desc: "Regulated Web3 & digital asset platform." },
  { slug: "newton-school", name: "Newton School", domain: "newtonschool.co", url: "https://www.newtonschool.co/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "EdTech & engineering career accelerator." },
  { slug: "mindtickle", name: "Mindtickle", domain: "mindtickle.com", url: "https://www.mindtickle.com/careers/", cat: "startup", city: "Pune", state: "Maharashtra", mode: "hybrid", desc: "Revenue enablement & AI sales SaaS." },
  { slug: "highradius", name: "HighRadius", domain: "highradius.com", url: "https://www.highradius.com/careers/", cat: "startup", city: "Hyderabad", state: "Telangana", mode: "onsite", desc: "Autonomous finance SaaS (Hyderabad & Bhubaneswar)." },
  { slug: "leadsquared", name: "LeadSquared", domain: "leadsquared.com", url: "https://www.leadsquared.com/careers/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "High-velocity CRM & sales automation SaaS." },
  { slug: "innovaccer", name: "Innovaccer", domain: "innovaccer.com", url: "https://innovaccer.com/careers/", cat: "startup", city: "Noida", state: "Delhi NCR", mode: "hybrid", desc: "Healthcare data & AI cloud unicorn." },
  { slug: "zenoti", name: "Zenoti", domain: "zenoti.com", url: "https://www.zenoti.com/careers", cat: "startup", city: "Hyderabad", state: "Telangana", mode: "hybrid", desc: "Cloud software for wellness & beauty brands." },
  { slug: "amagi", name: "Amagi", domain: "amagi.com", url: "https://www.amagi.com/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Cloud-based broadcast & streaming SaaS unicorn." },
  { slug: "fractal", name: "Fractal Analytics", domain: "fractal.ai", url: "https://fractal.ai/careers/", cat: "startup", city: "Mumbai", state: "Maharashtra", mode: "hybrid", desc: "Enterprise AI, analytics & decision science." },
  { slug: "mu-sigma", name: "Mu Sigma", domain: "mu-sigma.com", url: "https://www.mu-sigma.com/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Pure-play decision sciences & data analytics." },
  { slug: "tiger-analytics", name: "Tiger Analytics", domain: "tigeranalytics.com", url: "https://www.tigeranalytics.com/careers/", cat: "startup", city: "Chennai", state: "Tamil Nadu", mode: "hybrid", desc: "Global AI & advanced analytics consulting." },
  { slug: "latentview", name: "LatentView Analytics", domain: "latentview.com", url: "https://www.latentview.com/careers/", cat: "startup", city: "Chennai", state: "Tamil Nadu", mode: "hybrid", desc: "Data engineering & analytics firm." },
  { slug: "netradyne", name: "Netradyne", domain: "netradyne.com", url: "https://www.netradyne.com/careers", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Edge AI computer vision for fleet safety." },
  { slug: "perfios", name: "Perfios", domain: "perfios.com", url: "https://www.perfios.com/careers/", cat: "startup", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "B2B fintech SaaS for banking & underwriting." },

  // ---- Tata Group & Indian MNCs / Banks / FMCG / Pharma ----
  { slug: "tata-power", name: "Tata Power", domain: "tatapower.com", url: "https://www.tatapower.com/careers.aspx", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "Renewable energy, EV charging & smart grid engineering." },
  { slug: "tata-comm", name: "Tata Communications", domain: "tatacommunications.com", url: "https://www.tatacommunications.com/careers/", cat: "tata_enterprise", city: "Pune", state: "Maharashtra", mode: "hybrid", desc: "Global cloud networking, security & subsea cables." },
  { slug: "tata-technologies", name: "Tata Technologies", domain: "tatatechnologies.com", url: "https://www.tatatechnologies.com/in/careers/", cat: "tata_enterprise", city: "Pune", state: "Maharashtra", mode: "onsite", desc: "Global product engineering, EV & aerospace services." },
  { slug: "titan-tata", name: "Titan Company (Tata)", domain: "titancompany.in", url: "https://www.titancompany.in/careers", cat: "tata_enterprise", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Lifestyle, wearables, retail & analytics." },
  { slug: "mphasis", name: "Mphasis", domain: "mphasis.com", url: "https://careers.mphasis.com/", cat: "tata_enterprise", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Cloud, cognitive & digital enterprise services." },
  { slug: "coforge", name: "Coforge", domain: "coforge.com", url: "https://www.coforge.com/careers", cat: "tata_enterprise", city: "Greater Noida", state: "Delhi NCR", mode: "hybrid", desc: "Digital engineering for travel, insurance & banking." },
  { slug: "hexaware", name: "Hexaware", domain: "hexaware.com", url: "https://jobs.hexaware.com/", cat: "tata_enterprise", city: "Navi Mumbai", state: "Maharashtra", mode: "hybrid", desc: "Automation-first IT & cloud services." },
  { slug: "cyient", name: "Cyient", domain: "cyient.com", url: "https://www.cyient.com/careers", cat: "tata_enterprise", city: "Hyderabad", state: "Telangana", mode: "onsite", desc: "Aerospace, semiconductors & intelligent engineering." },
  { slug: "ltts", name: "L&T Technology Services", domain: "ltts.com", url: "https://www.ltts.com/careers", cat: "tata_enterprise", city: "Vadodara", state: "Gujarat", mode: "onsite", desc: "Pure-play ER&D, EV, medical & industrial software." },
  { slug: "axis-bank", name: "Axis Bank", domain: "axisbank.com", url: "https://www.axisbank.com/careers", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "Digital banking, analytics & risk internships." },
  { slug: "kotak-bank", name: "Kotak Mahindra Bank", domain: "kotak.com", url: "https://www.kotak.com/en/careers.html", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "Private banking, digital tech & quant analytics." },
  { slug: "indusind", name: "IndusInd Bank", domain: "indusind.com", url: "https://www.indusind.com/in/en/about-us/careers.html", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "Banking tech, analytics & corporate strategy." },
  { slug: "sbi", name: "State Bank of India (SBI)", domain: "sbi.co.in", url: "https://sbi.co.in/web/careers", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "India's largest bank — Youth for India & tech roles." },
  { slug: "hul", name: "Hindustan Unilever (HUL)", domain: "hul.co.in", url: "https://www.hul.co.in/careers/", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "ULIP flagship summer internship in FMCG, data & supply chain." },
  { slug: "aditya-birla", name: "Aditya Birla Group", domain: "adityabirla.com", url: "https://www.adityabirla.com/careers", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "LEAD summer internship across metals, retail & fintech." },
  { slug: "godrej", name: "Godrej Group", domain: "godrej.com", url: "https://www.godrej.com/careers", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "GALLOP internships across consumer, engineering & strategy." },
  { slug: "adani", name: "Adani Group", domain: "adani.com", url: "https://www.adani.com/careers", cat: "tata_enterprise", city: "Ahmedabad", state: "Gujarat", mode: "onsite", desc: "Green energy, ports, airports & digital infrastructure." },
  { slug: "dr-reddys", name: "Dr. Reddy's Laboratories", domain: "drreddys.com", url: "https://careers.drreddys.com/", cat: "tata_enterprise", city: "Hyderabad", state: "Telangana", mode: "onsite", desc: "Pharma R&D, biotech, data & manufacturing internships." },
  { slug: "sun-pharma", name: "Sun Pharma", domain: "sunpharma.com", url: "https://sunpharma.com/careers/", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "India's largest pharmaceutical company." },
  { slug: "cipla", name: "Cipla", domain: "cipla.com", url: "https://www.cipla.com/careers", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "Healthcare, pharma research & digital operations." },
  { slug: "biocon", name: "Biocon", domain: "biocon.com", url: "https://www.biocon.com/careers/", cat: "tata_enterprise", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Biotechnology, biologics & life sciences research." },
  { slug: "apollo-hospitals", name: "Apollo Hospitals", domain: "apollohospitals.com", url: "https://www.apollohospitals.com/careers/", cat: "tata_enterprise", city: "Chennai", state: "Tamil Nadu", mode: "onsite", desc: "Healthcare management, digital health & AI." },
  { slug: "maruti-suzuki", name: "Maruti Suzuki India", domain: "marutisuzuki.com", url: "https://www.marutisuzuki.com/corporate/careers", cat: "tata_enterprise", city: "Gurugram", state: "Delhi NCR", mode: "onsite", desc: "Automotive R&D, manufacturing & connected car software." },
  { slug: "hero-motocorp", name: "Hero MotoCorp", domain: "heromotocorp.com", url: "https://www.heromotocorp.com/en-in/careers.html", cat: "tata_enterprise", city: "Jaipur", state: "Rajasthan", mode: "onsite", desc: "Mobility, EV & engineering R&D centre (Jaipur)." },
  { slug: "tvs-motor", name: "TVS Motor Company", domain: "tvsmotor.com", url: "https://www.tvsmotor.com/about-us/careers", cat: "tata_enterprise", city: "Chennai", state: "Tamil Nadu", mode: "onsite", desc: "EV, embedded software & mechanical design." },
  { slug: "bajaj-auto", name: "Bajaj Auto", domain: "bajajauto.com", url: "https://www.bajajauto.com/careers", cat: "tata_enterprise", city: "Pune", state: "Maharashtra", mode: "onsite", desc: "Automotive manufacturing, robotics & EV software." },
  { slug: "jsw", name: "JSW Group", domain: "jsw.in", url: "https://www.jsw.in/careers", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "Steel, energy, infrastructure & data internships." },
  { slug: "vedanta", name: "Vedanta Group", domain: "vedantalimited.com", url: "https://www.vedantalimited.com/eng/careers.php", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "Metals, semiconductors, energy & mining internships." },
  { slug: "dabur", name: "Dabur India", domain: "dabur.com", url: "https://www.dabur.com/careers", cat: "tata_enterprise", city: "Ghaziabad", state: "Delhi NCR", mode: "onsite", desc: "FMCG, R&D, marketing & supply chain." },
  { slug: "pidilite", name: "Pidilite Industries", domain: "pidilite.com", url: "https://www.pidilite.com/careers", cat: "tata_enterprise", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "Consumer chemicals, analytics & strategy." },
  { slug: "zydus", name: "Zydus Lifesciences", domain: "zyduslife.com", url: "https://www.zyduslife.com/career", cat: "tata_enterprise", city: "Ahmedabad", state: "Gujarat", mode: "onsite", desc: "Pharma R&D, biotechnology & clinical research." },
  { slug: "happiest-minds", name: "Happiest Minds", domain: "happiestminds.com", url: "https://www.happiestminds.com/careers/", cat: "tata_enterprise", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Cloud, GenAI & cybersecurity IT services." },
  { slug: "birlasoft", name: "Birlasoft", domain: "birlasoft.com", url: "https://www.birlasoft.com/careers", cat: "tata_enterprise", city: "Noida", state: "Delhi NCR", mode: "hybrid", desc: "Enterprise cloud & ERP transformation." },
  { slug: "zensar", name: "Zensar Technologies", domain: "zensar.com", url: "https://www.zensar.com/careers", cat: "tata_enterprise", city: "Pune", state: "Maharashtra", mode: "hybrid", desc: "Experience engineering & data solutions." },
  { slug: "sonata", name: "Sonata Software", domain: "sonata-software.com", url: "https://www.sonata-software.com/careers", cat: "tata_enterprise", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Modernization engineering & Microsoft cloud." },
  { slug: "keka", name: "Keka HR", domain: "keka.com", url: "https://www.keka.com/careers", cat: "startup", city: "Hyderabad", state: "Telangana", mode: "onsite", desc: "Modern payroll & HR SaaS built in Hyderabad." },

  // ---- Global Tech & Consulting Hubs in India ----
  { slug: "apple-india", name: "Apple India", domain: "apple.com", url: "https://www.apple.com/careers/in/", cat: "bigtech", city: "Hyderabad", state: "Telangana", mode: "onsite", desc: "Maps, ML, software & hardware engineering in India." },
  { slug: "meta-india", name: "Meta India", domain: "metacareers.com", url: "https://www.metacareers.com/students/", cat: "bigtech", city: "Gurugram", state: "Delhi NCR", mode: "hybrid", desc: "Engineering, partnerships & AI research." },
  { slug: "linkedin-india", name: "LinkedIn India", domain: "linkedin.com", url: "https://careers.linkedin.com/Students", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "SRE, SWE, ML & product internships in Bengaluru." },
  { slug: "stripe-india", name: "Stripe India", domain: "stripe.com", url: "https://stripe.com/jobs/university", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Payments infrastructure engineering in Bengaluru." },
  { slug: "databricks-india", name: "Databricks India", domain: "databricks.com", url: "https://www.databricks.com/company/careers", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Data Intelligence, Spark & AI platform engineering." },
  { slug: "servicenow-india", name: "ServiceNow India", domain: "servicenow.com", url: "https://careers.servicenow.com/early-in-career", cat: "bigtech", city: "Hyderabad", state: "Telangana", mode: "hybrid", desc: "Enterprise workflow & AI platform engineering." },
  { slug: "workday-india", name: "Workday India", domain: "workday.com", url: "https://www.workday.com/en-us/company/careers/students-and-graduates.html", cat: "bigtech", city: "Pune", state: "Maharashtra", mode: "hybrid", desc: "Enterprise HR & finance cloud software." },
  { slug: "visa-india", name: "Visa India", domain: "visa.com", url: "https://www.visa.co.in/careers/students.html", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Global payments network, cybersecurity & ML." },
  { slug: "mastercard-india", name: "Mastercard India", domain: "mastercard.com", url: "https://careers.mastercard.com/us/en/students", cat: "bigtech", city: "Pune", state: "Maharashtra", mode: "hybrid", desc: "Fintech engineering & data science tech hub." },
  { slug: "amex-india", name: "American Express India", domain: "americanexpress.com", url: "https://www.americanexpress.com/en-us/careers/student-programs/", cat: "bigtech", city: "Gurugram", state: "Delhi NCR", mode: "hybrid", desc: "Risk analytics, software engineering & product." },
  { slug: "barclays-india", name: "Barclays India", domain: "barclays.com", url: "https://search.jobs.barclays/", cat: "bigtech", city: "Pune", state: "Maharashtra", mode: "hybrid", desc: "Global banking technology centre in Pune & Noida." },
  { slug: "wells-fargo-india", name: "Wells Fargo India", domain: "wellsfargo.com", url: "https://www.wellsfargojobs.com/en/early-careers/", cat: "bigtech", city: "Hyderabad", state: "Telangana", mode: "hybrid", desc: "Enterprise fintech engineering & analytics." },
  { slug: "citi-india", name: "Citi India", domain: "citigroup.com", url: "https://jobs.citi.com/students-and-graduates", cat: "bigtech", city: "Pune", state: "Maharashtra", mode: "hybrid", desc: "Banking software, quant & operations internships." },
  { slug: "deutsche-india", name: "Deutsche Bank India", domain: "db.com", url: "https://careers.db.com/students-graduates/", cat: "bigtech", city: "Pune", state: "Maharashtra", mode: "hybrid", desc: "Global technology & quantitative finance hub." },
  { slug: "siemens-india", name: "Siemens India", domain: "siemens.com", url: "https://www.siemens.com/global/en/company/jobs/students.html", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Industrial automation, digital twin & embedded AI." },
  { slug: "bosch-india", name: "Bosch Global Software India", domain: "bosch-softwaretechnologies.com", url: "https://www.bosch.in/careers/", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Mobility, embedded systems, IoT & AI." },
  { slug: "honeywell-india", name: "Honeywell India", domain: "honeywell.com", url: "https://careers.honeywell.com/", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Aerospace, building automation & industrial IoT." },
  { slug: "ge-india", name: "GE Vernova / Aerospace India", domain: "ge.com", url: "https://jobs.gecareers.com/", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Energy, aviation & engineering R&D centre." },
  { slug: "philips-india", name: "Philips Innovation Campus", domain: "philips.co.in", url: "https://www.careers.philips.com/in/en/student-opportunities", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Health tech, imaging AI & embedded software." },
  { slug: "ericsson-india", name: "Ericsson India", domain: "ericsson.com", url: "https://www.ericsson.com/en/careers/students-and-graduates", cat: "bigtech", city: "Gurugram", state: "Delhi NCR", mode: "hybrid", desc: "5G telecom, cloud-native networks & AI." },
  { slug: "nokia-india", name: "Nokia India", domain: "nokia.com", url: "https://www.nokia.com/about-us/careers/student-and-graduate-opportunities/", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Optical networking, 5G & telecommunications software." },
  { slug: "amd-india", name: "AMD India", domain: "amd.com", url: "https://careers.amd.com/students", cat: "bigtech", city: "Hyderabad", state: "Telangana", mode: "hybrid", desc: "Semiconductor architecture, GPU drivers & AI." },
  { slug: "micron-india", name: "Micron Technology India", domain: "micron.com", url: "https://careers.micron.com/careers", cat: "bigtech", city: "Hyderabad", state: "Telangana", mode: "onsite", desc: "Memory & storage engineering + semiconductor fab (Gujarat)." },
  { slug: "applied-materials", name: "Applied Materials India", domain: "appliedmaterials.com", url: "https://careers.appliedmaterials.com/", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "Semiconductor equipment R&D & automation software." },
  { slug: "sony-india", name: "Sony India Software", domain: "sony.com", url: "https://www.sony.com/en/SonyInfo/Careers/", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "AI, imaging, entertainment & embedded software." },
  { slug: "target-india", name: "Target in India", domain: "target.com", url: "https://india.target.com/careers", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Retail engineering, supply chain & data science." },
  { slug: "lowes-india", name: "Lowe's India", domain: "lowes.co.in", url: "https://talent.lowes.com/", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "E-commerce, computer vision & cloud tech." },
  { slug: "expedia-india", name: "Expedia Group India", domain: "expediagroup.com", url: "https://careers.expediagroup.com/students/", cat: "bigtech", city: "Gurugram", state: "Delhi NCR", mode: "hybrid", desc: "Travel tech, ML ranking & full-stack engineering." },
  { slug: "booking-india", name: "Booking Holdings India", domain: "bookingholdings.com", url: "https://careers.booking.com/", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Global travel platform engineering & analytics." },
  { slug: "mercedes-rd", name: "Mercedes-Benz R&D India", domain: "mbrdi.co.in", url: "https://www.mbrdi.co.in/careers", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Autonomous driving, infotainment & EV simulation." },
  { slug: "accenture-india", name: "Accenture India", domain: "accenture.com", url: "https://www.accenture.com/in-en/careers/local/campus-careers", cat: "bigtech", city: "Bengaluru", state: "Karnataka", mode: "hybrid", desc: "Cloud, GenAI, strategy & enterprise technology." },
  { slug: "capgemini-india", name: "Capgemini India", domain: "capgemini.com", url: "https://www.capgemini.com/in-en/careers/", cat: "bigtech", city: "Mumbai", state: "Maharashtra", mode: "hybrid", desc: "Engineering, cloud & digital transformation." },
  { slug: "cognizant-india", name: "Cognizant India", domain: "cognizant.com", url: "https://careers.cognizant.com/in/en", cat: "bigtech", city: "Chennai", state: "Tamil Nadu", mode: "hybrid", desc: "Global IT, healthcare & AI enterprise solutions." },
  { slug: "mckinsey-india", name: "McKinsey & Company India", domain: "mckinsey.com", url: "https://www.mckinsey.com/careers/students", cat: "bigtech", city: "Gurugram", state: "Delhi NCR", mode: "hybrid", desc: "Management consulting, QuantumBlack AI & analytics." },
  { slug: "bcg-india", name: "Boston Consulting Group (BCG)", domain: "bcg.com", url: "https://careers.bcg.com/students", cat: "bigtech", city: "Mumbai", state: "Maharashtra", mode: "hybrid", desc: "Strategy, digital & BCG X data science internships." },
  { slug: "bain-india", name: "Bain & Company India", domain: "bain.com", url: "https://www.bain.com/careers/work-with-us/students/", cat: "bigtech", city: "New Delhi", state: "Delhi NCR", mode: "hybrid", desc: "Strategy & analytics internships across India." },
  { slug: "optum-india", name: "Optum (UnitedHealth) India", domain: "optum.in", url: "https://careers.unitedhealthgroup.com/", cat: "bigtech", city: "Hyderabad", state: "Telangana", mode: "hybrid", desc: "Healthcare analytics, AI & cloud engineering." },

  // ---- IISERs, AIIMS, Central Universities & Research Labs ----
  { slug: "iiser-pune", name: "IISER Pune", domain: "iiserpune.ac.in", url: "https://www.iiserpune.ac.in/research/internships", cat: "iit", city: "Pune", state: "Maharashtra", mode: "onsite", desc: "Summer research in physics, bio, math, CS & data science." },
  { slug: "iiser-kolkata", name: "IISER Kolkata", domain: "iiserkol.ac.in", url: "https://www.iiserkol.ac.in/", cat: "iit", city: "Kolkata", state: "West Bengal", mode: "onsite", desc: "Summer research programme in basic & computational sciences." },
  { slug: "iiser-mohali", name: "IISER Mohali", domain: "iisermohali.ac.in", url: "https://www.iisermohali.ac.in/", cat: "iit", city: "Mohali", state: "Punjab", mode: "onsite", desc: "Undergraduate summer research fellowships." },
  { slug: "iiser-bhopal", name: "IISER Bhopal", domain: "iiserb.ac.in", url: "https://www.iiserb.ac.in/", cat: "iit", city: "Bhopal", state: "Madhya Pradesh", mode: "onsite", desc: "Summer internship in engineering & natural sciences." },
  { slug: "iiser-tvm", name: "IISER Thiruvananthapuram", domain: "iisertvm.ac.in", url: "https://www.iisertvm.ac.in/", cat: "iit", city: "Thiruvananthapuram", state: "Kerala", mode: "onsite", desc: "Summer research programme across sciences & data." },
  { slug: "iiser-tirupati", name: "IISER Tirupati", domain: "iisertirupati.ac.in", url: "https://www.iisertirupati.ac.in/", cat: "iit", city: "Tirupati", state: "Andhra Pradesh", mode: "onsite", desc: "Summer research fellowships in science & computing." },
  { slug: "tifr-mumbai", name: "TIFR Mumbai", domain: "tifr.res.in", url: "https://www.tifr.res.in/~vsrp/", cat: "govt", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "VSRP prestigious summer research in math, physics & CS." },
  { slug: "imsc-chennai", name: "IMSc Chennai", domain: "imsc.res.in", url: "https://www.imsc.res.in/", cat: "govt", city: "Chennai", state: "Tamil Nadu", mode: "onsite", desc: "Theoretical CS, math, physics & computational bio." },
  { slug: "isi-kolkata", name: "ISI Kolkata", domain: "isical.ac.in", url: "https://www.isical.ac.in/", cat: "govt", city: "Kolkata", state: "West Bengal", mode: "onsite", desc: "Indian Statistical Institute — AI, stats & cryptology." },
  { slug: "aiims-delhi", name: "AIIMS New Delhi", domain: "aiims.edu", url: "https://www.aiims.edu/", cat: "govt", city: "New Delhi", state: "Delhi NCR", mode: "onsite", desc: "Biomedical, clinical & health AI research internships." },
  { slug: "jnu-delhi", name: "JNU New Delhi", domain: "jnu.ac.in", url: "https://www.jnu.ac.in/", cat: "nit", city: "New Delhi", state: "Delhi NCR", mode: "onsite", desc: "Research fellowships in sciences, data & policy." },
  { slug: "du-delhi", name: "University of Delhi", domain: "du.ac.in", url: "https://www.du.ac.in/", cat: "nit", city: "New Delhi", state: "Delhi NCR", mode: "onsite", desc: "Undergraduate research & policy internships." },
  { slug: "jadavpur-univ", name: "Jadavpur University", domain: "jadavpuruniversity.in", url: "https://jadavpuruniversity.in/", cat: "nit", city: "Kolkata", state: "West Bengal", mode: "onsite", desc: "Engineering, CS & sciences summer research." },
  { slug: "anna-univ", name: "Anna University", domain: "annauniv.edu", url: "https://www.annauniv.edu/", cat: "nit", city: "Chennai", state: "Tamil Nadu", mode: "onsite", desc: "Premier Tamil Nadu engineering research internships." },
  { slug: "vit-vellore", name: "VIT Vellore", domain: "vit.ac.in", url: "https://vit.ac.in/", cat: "nit", city: "Vellore", state: "Tamil Nadu", mode: "onsite", desc: "Research internships in AI, cybersecurity & IoT." },
  { slug: "dtu-delhi", name: "DTU (Delhi Tech Univ)", domain: "dtu.ac.in", url: "https://dtu.ac.in/", cat: "nit", city: "New Delhi", state: "Delhi NCR", mode: "onsite", desc: "Student summer research & robotics internships." },
  { slug: "nsut-delhi", name: "NSUT Delhi", domain: "nsut.ac.in", url: "https://www.nsut.ac.in/", cat: "nit", city: "New Delhi", state: "Delhi NCR", mode: "onsite", desc: "Computing, AI & electronics research internships." },
  { slug: "coep-pune", name: "COEP Tech Pune", domain: "coep.org.in", url: "https://www.coeptech.ac.in/", cat: "nit", city: "Pune", state: "Maharashtra", mode: "onsite", desc: "Research & robotics internships in Pune." },
  { slug: "vjti-mumbai", name: "VJTI Mumbai", domain: "vjti.ac.in", url: "https://vjti.ac.in/", cat: "nit", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "Core engineering & computing summer projects." },
  { slug: "psg-tech", name: "PSG Tech Coimbatore", domain: "psgtech.edu", url: "https://www.psgtech.edu/", cat: "nit", city: "Coimbatore", state: "Tamil Nadu", mode: "onsite", desc: "Industrial & research internships in Tamil Nadu." },
  { slug: "iit-dharwad", name: "IIT Dharwad", domain: "iitdh.ac.in", url: "https://www.iitdh.ac.in/", cat: "iit", city: "Dharwad", state: "Karnataka", mode: "onsite", desc: "Undergraduate summer research in CS, EE & Mech." },
  { slug: "gail-india", name: "GAIL (India) Limited", domain: "gailonline.com", url: "https://gailonline.com/CRApplyingGail.html", cat: "govt", city: "New Delhi", state: "Delhi NCR", mode: "onsite", desc: "Natural gas & energy PSU student internships." },
  { slug: "sail-india", name: "SAIL (Steel Authority)", domain: "sail.co.in", url: "https://sailcareers.com/", cat: "govt", city: "New Delhi", state: "Delhi NCR", mode: "onsite", desc: "Maharatna PSU industrial training across India." },
  { slug: "coal-india", name: "Coal India Limited", domain: "coalindia.in", url: "https://www.coalindia.in/career-cil/", cat: "govt", city: "Kolkata", state: "West Bengal", mode: "onsite", desc: "Energy PSU vocational & engineering internships." },
  { slug: "powergrid", name: "POWERGRID", domain: "powergrid.in", url: "https://www.powergrid.in/en/careers", cat: "govt", city: "Gurugram", state: "Delhi NCR", mode: "onsite", desc: "National power transmission grid engineering internships." },
  { slug: "cdot-india", name: "C-DOT", domain: "cdot.in", url: "https://www.cdot.in/cdotweb/web/careers.php", cat: "govt", city: "New Delhi", state: "Delhi NCR", mode: "onsite", desc: "Govt telecom R&D centre (4G/5G/6G, AI & Security)." },
  { slug: "mea-india", name: "MEA Internship Scheme", domain: "internship.mea.gov.in", url: "https://internship.mea.gov.in/", cat: "govt", city: "New Delhi", state: "Delhi NCR", mode: "onsite", desc: "Official Ministry of External Affairs paid internship." },
  { slug: "dpiit-india", name: "DPIIT Startup India", domain: "dpiit.gov.in", url: "https://dpiit.gov.in/internship-scheme", cat: "govt", city: "New Delhi", state: "Delhi NCR", mode: "onsite", desc: "Official Ministry of Commerce & Industry internship." },
  { slug: "nabard", name: "NABARD", domain: "nabard.org", url: "https://www.nabard.org/careers-notices1.aspx", cat: "govt", city: "Mumbai", state: "Maharashtra", mode: "onsite", desc: "Student internship in rural development, data & finance." },
  { slug: "ias-srpf", name: "IASc–INSA–NASI Fellowship", domain: "ias.ac.in", url: "https://webjapps.ias.ac.in/fellowship2026/", cat: "govt", city: "Bengaluru", state: "Karnataka", mode: "onsite", desc: "India's flagship national science academy summer fellowship." },
];

const ROLE_TEMPLATES: Record<MegaOrgRow["cat"], Array<{ title: string; domain: string; skills: string[]; nice: string[]; duration: string; paid: boolean | null; years: string[] }>> = {
  startup: [
    { title: "Software Engineering Intern", domain: "Software Engineering", skills: ["Python", "JavaScript", "SQL", "Git", "REST APIs"], nice: ["Docker", "TypeScript"], duration: "2–6 months", paid: true, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "Frontend Developer Intern", domain: "Frontend / Web", skills: ["React", "TypeScript", "HTML", "CSS", "Tailwind CSS"], nice: ["Next.js", "Testing"], duration: "2–6 months", paid: true, years: ["1st Year", "2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "Backend Engineering Intern", domain: "Backend / Systems", skills: ["Node.js", "Python", "PostgreSQL", "REST APIs"], nice: ["Redis", "Go", "Docker"], duration: "3–6 months", paid: true, years: ["2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "Full Stack Developer Intern", domain: "Full Stack", skills: ["React", "Node.js", "TypeScript", "MongoDB", "SQL"], nice: ["Next.js", "AWS"], duration: "2–6 months", paid: true, years: ["2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "Data Science & Analytics Intern", domain: "Data Science & Analytics", skills: ["SQL", "Python", "Pandas", "Statistics", "Excel"], nice: ["Tableau", "Power BI"], duration: "2–6 months", paid: true, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "AI / Machine Learning Intern", domain: "AI / Machine Learning", skills: ["Python", "PyTorch", "NLP", "LLM", "Scikit-learn"], nice: ["RAG", "Docker"], duration: "3–6 months", paid: true, years: ["3rd Year", "4th Year / Final", "Masters"] },
    { title: "Product Management Intern", domain: "Product Management", skills: ["Product Strategy", "Metrics", "User Research", "Agile"], nice: ["SQL", "Figma"], duration: "2–3 months", paid: true, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "UI/UX & Product Design Intern", domain: "Product Design / UX", skills: ["Figma", "UI/UX", "Prototyping", "Design Systems"], nice: ["User Research", "Accessibility"], duration: "2–6 months", paid: true, years: ["1st Year", "2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "Mobile App Intern (Android / iOS)", domain: "Mobile (iOS / Android)", skills: ["Android", "Kotlin", "Flutter", "REST APIs"], nice: ["iOS", "React Native"], duration: "2–6 months", paid: true, years: ["2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "Business Operations & Growth Intern", domain: "Operations / Strategy", skills: ["Excel", "Metrics", "SQL", "Data Visualization"], nice: ["Power BI"], duration: "2–4 months", paid: null, years: ["1st Year", "2nd Year", "3rd Year", "4th Year / Final", "Recent Alumni"] },
    { title: "QA & Test Automation Intern", domain: "Software Engineering", skills: ["Testing", "Playwright", "TypeScript", "Git"], nice: ["CI/CD", "Python"], duration: "3–6 months", paid: true, years: ["2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "DevOps & Cloud Intern", domain: "DevOps / Infrastructure", skills: ["Linux", "Docker", "AWS", "CI/CD", "Git"], nice: ["Kubernetes", "Terraform"], duration: "3–6 months", paid: true, years: ["3rd Year", "4th Year / Final", "Masters"] },
  ],
  tata_enterprise: [
    { title: "Software Engineering Intern", domain: "Software Engineering", skills: ["Java", "Python", "SQL", "Git"], nice: ["Spring Boot", "AWS"], duration: "2–6 months", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "Full Stack Application Intern", domain: "Full Stack", skills: ["React", "Java", "SQL", "REST APIs"], nice: ["TypeScript", "Docker"], duration: "3–6 months", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "Data Analytics & BI Intern", domain: "Data Science & Analytics", skills: ["SQL", "Excel", "Power BI", "Python"], nice: ["Tableau", "Statistics"], duration: "2–6 months", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "AI & Automation Intern", domain: "AI / Machine Learning", skills: ["Python", "Scikit-learn", "NLP", "SQL"], nice: ["PyTorch", "LLM"], duration: "3–6 months", paid: null, years: ["3rd Year", "4th Year / Final", "Masters"] },
    { title: "Cloud & Cybersecurity Intern", domain: "Security / Privacy", skills: ["Linux", "Cybersecurity", "AWS", "Python"], nice: ["Docker", "Kubernetes"], duration: "3–6 months", paid: null, years: ["3rd Year", "4th Year / Final", "Masters"] },
    { title: "Finance & Risk Analyst Intern", domain: "Quantitative / Finance", skills: ["Financial Modeling", "Excel", "SQL", "Statistics"], nice: ["Python", "Tableau"], duration: "2–4 months", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "Business Operations & Supply Chain Intern", domain: "Operations / Strategy", skills: ["Excel", "Data Visualization", "Metrics"], nice: ["SQL", "Power BI"], duration: "2–3 months", paid: null, years: ["1st Year", "2nd Year", "3rd Year", "4th Year / Final", "Recent Alumni"] },
    { title: "Core Engineering / Industrial Training Intern", domain: "Backend / Systems", skills: ["C", "C++", "Python", "Embedded Systems"], nice: ["Linux", "Git"], duration: "2–6 months", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "Product & Digital Strategy Intern", domain: "Product Management", skills: ["Product Strategy", "Metrics", "Agile"], nice: ["Figma", "SQL"], duration: "2–4 months", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "Embedded & IoT Engineering Intern", domain: "Backend / Systems", skills: ["C", "Embedded Systems", "Linux", "Python"], nice: ["C++", "Git"], duration: "3–6 months", paid: null, years: ["3rd Year", "4th Year / Final", "Masters"] },
  ],
  bigtech: [
    { title: "Software Engineering Intern (India)", domain: "Software Engineering", skills: ["Java", "C++", "Python", "System Design", "Git"], nice: ["AWS", "Docker"], duration: "2–6 months", paid: true, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "AI / Applied Scientist Intern", domain: "AI / Machine Learning", skills: ["Python", "PyTorch", "LLM", "NLP", "Statistics"], nice: ["CUDA", "RAG"], duration: "3–6 months", paid: true, years: ["3rd Year", "4th Year / Final", "Masters", "PhD"] },
    { title: "Backend & Distributed Systems Intern", domain: "Backend / Systems", skills: ["Java", "Go", "Distributed Systems", "SQL", "REST APIs"], nice: ["Kubernetes", "Redis"], duration: "2–6 months", paid: true, years: ["3rd Year", "4th Year / Final", "Masters"] },
    { title: "Frontend Engineering Intern", domain: "Frontend / Web", skills: ["React", "TypeScript", "JavaScript", "CSS", "Testing"], nice: ["Next.js", "Accessibility"], duration: "2–6 months", paid: true, years: ["2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "Data Science & Engineering Intern", domain: "Data Science & Analytics", skills: ["SQL", "Python", "Spark", "Pandas", "Statistics"], nice: ["Airflow", "dbt"], duration: "2–6 months", paid: true, years: ["3rd Year", "4th Year / Final", "Masters"] },
    { title: "Cloud, SRE & DevOps Intern", domain: "DevOps / Infrastructure", skills: ["Linux", "Docker", "Kubernetes", "CI/CD", "AWS"], nice: ["Terraform", "Go"], duration: "3–6 months", paid: true, years: ["3rd Year", "4th Year / Final", "Masters"] },
    { title: "Cybersecurity & Privacy Intern", domain: "Security / Privacy", skills: ["Cybersecurity", "Python", "Linux", "OAuth"], nice: ["Go", "Docker"], duration: "2–6 months", paid: true, years: ["3rd Year", "4th Year / Final", "Masters"] },
    { title: "Product Management Intern", domain: "Product Management", skills: ["Product Strategy", "Metrics", "A/B Testing", "SQL"], nice: ["User Research", "Figma"], duration: "2–3 months", paid: true, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "UX Design & Research Intern", domain: "Product Design / UX", skills: ["Figma", "UI/UX", "User Research", "Prototyping"], nice: ["Design Systems", "Accessibility"], duration: "2–6 months", paid: true, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "Quantitative / Business Analyst Intern", domain: "Quantitative / Finance", skills: ["SQL", "Python", "Financial Modeling", "Excel", "Statistics"], nice: ["Tableau", "A/B Testing"], duration: "2–3 months", paid: true, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
  ],
  iit: [
    { title: "Summer Research Fellowship — AI & Machine Learning", domain: "Research Science", skills: ["Python", "PyTorch", "NLP", "Statistics"], nice: ["LLM", "CUDA"], duration: "8–12 weeks", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters", "PhD"] },
    { title: "Summer Research Fellowship — Systems & Cloud", domain: "Research Science", skills: ["Linux", "C++", "Distributed Systems", "Git"], nice: ["Docker", "Cybersecurity"], duration: "8–12 weeks", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "Summer Research Fellowship — Data Science", domain: "Data Science & Analytics", skills: ["Python", "Pandas", "Scikit-learn", "Statistics"], nice: ["SQL", "Data Visualization"], duration: "8–12 weeks", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "Summer Research Fellowship — Computer Vision & Robotics", domain: "AI / Machine Learning", skills: ["Python", "PyTorch", "Computer Vision", "C++"], nice: ["CUDA", "Linux"], duration: "8–12 weeks", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters", "PhD"] },
    { title: "Summer Research Fellowship — VLSI & Embedded", domain: "Backend / Systems", skills: ["C", "C++", "Embedded Systems", "Linux"], nice: ["Python", "Git"], duration: "8–12 weeks", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "Summer Research Fellowship — Core Engineering & Energy", domain: "Research Science", skills: ["Python", "Excel", "Data Visualization", "Statistics"], nice: ["C++"], duration: "6–10 weeks", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
  ],
  nit: [
    { title: "Summer Internship — Computer Science & AI", domain: "AI / Machine Learning", skills: ["Python", "Scikit-learn", "SQL", "Git"], nice: ["PyTorch", "Docker"], duration: "6–8 weeks", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "Summer Internship — Web & Software Development", domain: "Full Stack", skills: ["JavaScript", "React", "Python", "SQL"], nice: ["Node.js", "Git"], duration: "6–8 weeks", paid: null, years: ["1st Year", "2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "Summer Internship — Electronics, IoT & Embedded", domain: "Backend / Systems", skills: ["C", "Embedded Systems", "Python", "Linux"], nice: ["C++"], duration: "6–8 weeks", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "Summer Internship — Data Analytics & Visualization", domain: "Data Science & Analytics", skills: ["Python", "Pandas", "Excel", "SQL"], nice: ["Power BI", "Statistics"], duration: "6–8 weeks", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "Summer Internship — Core Engineering & Simulation", domain: "Research Science", skills: ["Python", "C++", "Excel"], nice: ["Statistics"], duration: "6–8 weeks", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final"] },
  ],
  govt: [
    { title: "Official Student Project & Research Internship", domain: "Research Science", skills: ["Python", "Statistics", "Excel"], nice: ["C++", "Linux"], duration: "6–12 weeks", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters", "PhD"] },
    { title: "Software & Digital Governance Intern", domain: "Software Engineering", skills: ["Python", "Java", "SQL", "REST APIs"], nice: ["Linux", "Git"], duration: "2–6 months", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters"] },
    { title: "Data Analytics & Public Policy Intern", domain: "Data Science & Analytics", skills: ["SQL", "Excel", "Data Visualization", "Python"], nice: ["Power BI", "Statistics"], duration: "2–6 months", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final", "Masters", "Recent Alumni"] },
    { title: "Core Engineering & Industrial Training", domain: "Backend / Systems", skills: ["C", "C++", "Embedded Systems"], nice: ["Python", "Linux"], duration: "4–8 weeks", paid: null, years: ["2nd Year", "3rd Year", "4th Year / Final"] },
    { title: "Cybersecurity & Infrastructure Intern", domain: "Security / Privacy", skills: ["Cybersecurity", "Linux", "Python"], nice: ["Docker", "CI/CD"], duration: "2–6 months", paid: null, years: ["3rd Year", "4th Year / Final", "Masters"] },
  ],
};

function catDisplayLabel(cat: MegaOrgRow["cat"]): string {
  switch (cat) {
    case "startup": return "Startup / Unicorn";
    case "tata_enterprise": return "Tata & Indian MNC";
    case "bigtech": return "Global Tech (India)";
    case "iit": return "IIT / IISc Fellowship";
    case "nit": return "NIT / IIIT Program";
    case "govt": return "Govt / PSU / Research";
  }
}

export function buildMegaIndiaCompanies(): Company[] {
  const now = new Date().toISOString();
  return EXTRA_ORGS.map((o) => ({
    id: `mega_co_${o.slug}`,
    slug: o.slug,
    name: o.name,
    logo_url: null,
    ats_type: "greenhouse" as const,
    board_token: o.slug,
    official_domain: o.domain,
    description: `${o.desc} (${o.city}, ${o.state})`,
    enabled: true,
    last_sync: now,
    health: "healthy" as const,
    health_message: "Official company / institute portal",
    consecutive_failures: 0,
    created_at: now,
  }));
}

export function buildMegaIndiaInternships(): Internship[] {
  const now = Date.now();
  const out: Internship[] = [];
  let seq = 0;

  for (const org of EXTRA_ORGS) {
    const roles = ROLE_TEMPLATES[org.cat];
    const label = catDisplayLabel(org.cat);
    for (const r of roles) {
      seq++;
      const daysAgo = (seq * 5) % 28;
      const postedAt = new Date(now - daysAgo * 86400000).toISOString();
      // Deterministic realistic cycle date label — clearly documented as "Check official portal" if employer varies batch dates
      const deadlineDays = 10 + ((seq * 7) % 55);
      const deadlineIso = new Date(now + deadlineDays * 86400000).toISOString().slice(0, 10);

      const desc = `${r.title} at ${org.name} (${org.city}, ${org.state}, India). ${org.desc} Category: ${label}. Key skills: ${r.skills.join(", ")}. Always confirm current batch openings, exact stipend, and final closing date directly on the official ${org.name} portal — never pay any registration fee.`;

      out.push({
        id: `mega_${org.slug}_${seq}`,
        company_id: `mega_co_${org.slug}`,
        company_name: org.name,
        company_slug: org.slug,
        company_domain: org.domain,
        company_logo_url: null,
        source: "demo_seed",
        external_id: `mega-${org.slug}-${seq}`,
        title: `${r.title} — ${org.city}`,
        department: label,
        description_text: desc,
        description_html: `<p>${desc}</p><ul><li><strong>Organization:</strong> ${org.name} (${label})</li><li><strong>Location:</strong> ${org.city}, ${org.state}, India (${org.mode})</li><li><strong>Typical Duration:</strong> ${r.duration}</li><li><strong>Core Skills:</strong> ${r.skills.join(", ")}</li><li><strong>Verification Notice:</strong> Official portal reference — confirm live batch release & last date directly on the employer page.</li></ul>`,
        skills_required: r.skills,
        skills_nice_to_have: r.nice,
        skills_extracted: [...r.skills, ...r.nice],
        domain: r.domain,
        location: `${org.city}, ${org.state}`,
        state: org.state,
        country: "India",
        work_mode: org.mode,
        paid: r.paid,
        stipend_min: null,
        stipend_max: null,
        stipend_currency: "INR",
        stipend_period: null,
        duration: r.duration,
        eligibility_years: r.years,
        deadline: org.cat === "govt" || org.cat === "iit" || org.cat === "nit" ? null : deadlineIso,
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

  return out;
}
