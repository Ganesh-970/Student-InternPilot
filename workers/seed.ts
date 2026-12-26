import { readDb } from "../src/lib/db/local-store";

const db = readDb();
console.log(
  `[Student-InternPilot] Seed verified: ${db.companies.length} companies, ${db.internships.length} internships, ${db.users.length} users, schema v${db.schema_version}.`
);
console.log("Demo student login: demo@internpilot.dev / DemoPass123!");
console.log("Demo admin login:   admin@internpilot.dev / AdminPass123!");
