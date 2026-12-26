// India-only State & Union Territory catalog (all 28 States + 8 UTs + Remote / Pan-India)

export const INDIA_COUNTRY = "India";

export const INDIA_STATES_AND_UTS: string[] = [
  // States (28)
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  // Union Territories (8)
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi NCR",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

export const INDIA_ORG_TYPES = [
  { id: "all", label: "All Categories" },
  { id: "startup", label: "Startups & Unicorns" },
  { id: "tata_enterprise", label: "Tata & Indian MNCs" },
  { id: "bigtech", label: "Global Tech (India)" },
  { id: "iit", label: "IITs & IISc" },
  { id: "nit", label: "NITs & IIITs" },
  { id: "govt", label: "Govt, PSU & Research" },
] as const;

export type IndiaOrgType = (typeof INDIA_ORG_TYPES)[number]["id"];

// Keep exports compatible with existing imports
export const ALL_COUNTRY_NAMES = [INDIA_COUNTRY];
export const COUNTRIES_WITH_STATES = [
  { code: "IN", name: INDIA_COUNTRY, states: INDIA_STATES_AND_UTS },
];

export function getStatesForCountry(_countryName?: string): string[] {
  return INDIA_STATES_AND_UTS;
}

const INDIA_LOCATION_RX =
  /\b(india|pan[- ]?india|bengaluru|bangalore|hyderabad|mumbai|navi mumbai|pune|delhi|new delhi|noida|greater noida|gurgaon|gurugram|faridabad|ghaziabad|chennai|kolkata|ahmedabad|gandhinagar|jaipur|kochi|cochin|indore|bhopal|chandigarh|mohali|bhubaneswar|rourkela|coimbatore|nagpur|surat|vadodara|lucknow|kanpur|varanasi|prayagraj|thiruvananthapuram|trivandrum|kozhikode|calicut|visakhapatnam|vizag|mysuru|guwahati|patna|ranchi|jamshedpur|dhanbad|dehradun|roorkee|kharagpur|pilani|raipur|panaji|srinagar|jammu|shillong|puducherry|karnataka|maharashtra|telangana|tamil nadu|uttar pradesh|haryana|west bengal|gujarat|kerala|rajasthan|odisha|madhya pradesh|assam|bihar|jharkhand|punjab|uttarakhand|andhra pradesh|chhattisgarh|goa|himachal pradesh)\b/i;

const FOREIGN_LOCATION_RX =
  /\b(united states|usa|\bu\.s\.?\b|new york|nyc|san francisco|sf|seattle|austin|boston|chicago|los angeles|menlo park|palo alto|mountain view|sunnyvale|california|texas|ireland|dublin|united kingdom|\buk\b|london|canada|toronto|vancouver|montreal|germany|berlin|munich|france|paris|netherlands|amsterdam|singapore|japan|tokyo|australia|sydney|melbourne|switzerland|zurich|spain|madrid|barcelona|poland|warsaw|brazil|mexico|israel|tel aviv|south korea|seoul|taiwan|china|hong kong|uae|dubai|europe|emea|americas|latam|north america|apac)\b/i;

export function isIndiaOnlyLocation(location: string, country?: string | null): boolean {
  const cLow = (country ?? "").trim().toLowerCase();
  const lLow = (location ?? "").trim().toLowerCase();
  if (cLow === "india") return true;
  if (!INDIA_LOCATION_RX.test(lLow)) return false;
  if (cLow && cLow !== "india" && cLow !== "global / remote" && cLow !== "remote" && cLow !== "unspecified") {
    return false;
  }
  if (FOREIGN_LOCATION_RX.test(lLow) && !/\bindia\b/i.test(lLow)) return false;
  return true;
}

export function isStrictIndiaInternTitle(title: string): boolean {
  const t = title ?? "";
  if (/\b(senior executive|vice president|\bvp\b|director|principal|head of|chief)\b/i.test(t) && !/\bintern\b/i.test(t)) {
    return false;
  }
  return true;
}

export function inferStateFromLocation(location: string, _country?: string): string {
  const l = location.toLowerCase();
  if (/\b(bengaluru|bangalore|mysuru|mangalore|surathkal|hubballi|karnataka)\b/.test(l)) return "Karnataka";
  if (/\b(mumbai|pune|nagpur|nashik|thane|navi mumbai|maharashtra)\b/.test(l)) return "Maharashtra";
  if (/\b(hyderabad|warangal|secunderabad|telangana)\b/.test(l)) return "Telangana";
  if (/\b(delhi|new delhi|noida|greater noida|gurgaon|gurugram|faridabad|ghaziabad|ncr)\b/.test(l)) return "Delhi NCR";
  if (/\b(chennai|trichy|tiruchirappalli|coimbatore|madurai|vellore|tamil nadu)\b/.test(l)) return "Tamil Nadu";
  if (/\b(ahmedabad|gandhinagar|surat|vadodara|rajkot|gujarat)\b/.test(l)) return "Gujarat";
  if (/\b(kolkata|kharagpur|durgapur|siliguri|west bengal)\b/.test(l)) return "West Bengal";
  if (/\b(kanpur|lucknow|varanasi|prayagraj|allahabad|agra|uttar pradesh)\b/.test(l)) return "Uttar Pradesh";
  if (/\b(roorkee|dehradun|rishikesh|uttarakhand)\b/.test(l)) return "Uttarakhand";
  if (/\b(jaipur|jodhpur|udaipur|pilani|kota|rajasthan)\b/.test(l)) return "Rajasthan";
  if (/\b(kochi|cochin|calicut|kozhikode|trivandrum|thiruvananthapuram|palakkad|kerala)\b/.test(l)) return "Kerala";
  if (/\b(guwahati|silchar|assam)\b/.test(l)) return "Assam";
  if (/\b(bhubaneswar|rourkela|cuttack|odisha)\b/.test(l)) return "Odisha";
  if (/\b(indore|bhopal|jabalpur|gwalior|madhya pradesh)\b/.test(l)) return "Madhya Pradesh";
  if (/\b(patna|gaya|bihar)\b/.test(l)) return "Bihar";
  if (/\b(ranchi|jamshedpur|dhanbad|jharkhand)\b/.test(l)) return "Jharkhand";
  if (/\b(chandigarh|mohali|panchkula)\b/.test(l)) return "Chandigarh";
  if (/\b(jalandhar|amritsar|ludhiana|ropar|punjab)\b/.test(l)) return "Punjab";
  if (/\b(kurukshetra|hisar|haryana)\b/.test(l)) return "Haryana";
  if (/\b(mandi|hamirpur|shimla|himachal pradesh)\b/.test(l)) return "Himachal Pradesh";
  if (/\b(visakhapatnam|vizag|tirupati|vijayawada|andhra pradesh)\b/.test(l)) return "Andhra Pradesh";
  if (/\b(raipur|bhilai|chhattisgarh)\b/.test(l)) return "Chhattisgarh";
  if (/\b(panaji|goa)\b/.test(l)) return "Goa";
  if (/\b(srinagar|jammu|jammu and kashmir)\b/.test(l)) return "Jammu and Kashmir";
  if (/\b(leh|ladakh)\b/.test(l)) return "Ladakh";
  if (/\b(shillong|meghalaya)\b/.test(l)) return "Meghalaya";
  if (/\b(agartala|tripura)\b/.test(l)) return "Tripura";
  if (/\b(imphal|manipur)\b/.test(l)) return "Manipur";
  if (/\b(kohima|nagaland)\b/.test(l)) return "Nagaland";
  if (/\b(aizawl|mizoram)\b/.test(l)) return "Mizoram";
  if (/\b(itanagar|arunachal pradesh)\b/.test(l)) return "Arunachal Pradesh";
  if (/\b(gangtok|sikkim)\b/.test(l)) return "Sikkim";
  if (/\b(puducherry|pondicherry)\b/.test(l)) return "Puducherry";
  if (/\b(port blair|andaman)\b/.test(l)) return "Andaman and Nicobar Islands";
  return "";
}
