// Single source of truth for app identity and configuration.
// Rename the entire application by changing APP_NAME here.

export const APP_CONFIG = {
  APP_NAME: "Student-InternPilot",
  SHORT_NAME: "InternPilot",
  TAGLINE: "India-only official internships & premier academic programs",
  DESCRIPTION:
    "India-only official internship portal unifying live direct-apply ATS jobs (Greenhouse, Lever, Ashby, SmartRecruiters) with 90 IIT, IISc, NIT, IIIT, IISER, IIM, Govt & Workshop programs in INR.",
  DEFAULT_LOCALE: "en",
  REMEMBER_ME_DAYS: 30,
  STANDARD_SESSION_DAYS: 7,
  MATCH_CUTOFF_SCORE: 3.0,
  RECOMMENDED_CAP: 15,
  NEAR_MISS_COUNT: 5,
  MAX_CONSECUTIVE_MISSES_BEFORE_CLOSE: 1,
  VERSION: "1.0.0",
} as const;

export const DOMAINS = [
  "Software Engineering",
  "Frontend / Web",
  "Backend / Systems",
  "Full Stack",
  "AI / Machine Learning",
  "Data Science & Analytics",
  "Product Management",
  "Product Design / UX",
  "Security / Privacy",
  "DevOps / Infrastructure",
  "Mobile (iOS / Android)",
  "Research Science",
  "Quantitative / Finance",
  "Developer Relations",
  "Operations / Strategy",
] as const;

export const STUDY_YEARS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year / Final",
  "Masters",
  "PhD",
  "Recent Alumni",
] as const;

export const WORK_MODES = ["any", "remote", "hybrid", "onsite"] as const;

export const APPLICATION_STAGES = [
  { id: "saved", label: "Saved", color: "from-slate-400 to-slate-500", badge: "bg-slate-500/15 text-slate-300 border-slate-500/30" },
  { id: "applied", label: "Applied", color: "from-rose-400 to-rose-600", badge: "bg-rose-500/15 text-rose-300 border-rose-500/30" },
  { id: "assessment", label: "Assessment", color: "from-rose-400 to-rose-500", badge: "bg-rose-500/15 text-rose-300 border-rose-500/30" },
  { id: "interview", label: "Interview", color: "from-amber-400 to-rose-500", badge: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  { id: "offer", label: "Offer", color: "from-emerald-400 to-teal-500", badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  { id: "rejected", label: "Rejected", color: "from-rose-400 to-rose-600", badge: "bg-rose-500/15 text-rose-300 border-rose-500/30" },
] as const;

export type ApplicationStage = (typeof APPLICATION_STAGES)[number]["id"];

export const SKILL_CATALOG = [
  "TypeScript", "JavaScript", "Python", "Go", "Rust", "Java", "C++", "C#", "Ruby", "Kotlin", "Swift",
  "React", "Next.js", "Vue", "Angular", "Node.js", "Express", "Django", "FastAPI", "Flask", "Spring Boot",
  "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "GraphQL", "REST APIs",
  "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Terraform", "CI/CD", "Linux", "Git",
  "PyTorch", "TensorFlow", "Scikit-learn", "LLM", "NLP", "Computer Vision", "RAG", "LangChain",
  "Pandas", "NumPy", "Spark", "Airflow", "dbt", "Tableau", "Power BI", "Statistics", "A/B Testing",
  "Figma", "UI/UX", "Prototyping", "Design Systems", "User Research", "Accessibility",
  "Product Strategy", "Roadmapping", "Agile", "Metrics", "Tailwind CSS", "HTML", "CSS",
  "Distributed Systems", "System Design", "Microservices", "Cybersecurity", "OAuth", "WebSockets",
  "iOS", "Android", "React Native", "Flutter", "Unity", "C", "Embedded Systems", "CUDA",
  "Financial Modeling", "Excel", "Data Visualization", "Testing", "Playwright", "Vitest", "Jest",
] as const;

export const LEARNING_RESOURCES: Record<string, { label: string; url: string; provider: string }> = {
  typescript: { label: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html", provider: "Official Docs" },
  python: { label: "Python Official Tutorial", url: "https://docs.python.org/3/tutorial/", provider: "Python.org" },
  sql: { label: "SQLBolt Interactive Lessons", url: "https://sqlbolt.com/", provider: "SQLBolt" },
  postgresql: { label: "PostgreSQL Tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html", provider: "PostgreSQL" },
  docker: { label: "Docker Get Started", url: "https://docs.docker.com/get-started/", provider: "Docker Docs" },
  kubernetes: { label: "Kubernetes Basics", url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/", provider: "Kubernetes" },
  react: { label: "React.dev Learn", url: "https://react.dev/learn", provider: "React Docs" },
  "next.js": { label: "Next.js App Router Course", url: "https://nextjs.org/learn", provider: "Vercel" },
  pytorch: { label: "PyTorch Tutorials", url: "https://pytorch.org/tutorials/", provider: "PyTorch" },
  tensorflow: { label: "TensorFlow Tutorials", url: "https://www.tensorflow.org/tutorials", provider: "TensorFlow" },
  aws: { label: "AWS Skill Builder Free", url: "https://explore.skillbuilder.aws/", provider: "AWS" },
  gcp: { label: "Google Cloud Skills Boost", url: "https://www.cloudskillsboost.google/", provider: "Google Cloud" },
  go: { label: "A Tour of Go", url: "https://go.dev/tour/", provider: "Go.dev" },
  rust: { label: "The Rust Book", url: "https://doc.rust-lang.org/book/", provider: "Rust Lang" },
  figma: { label: "Figma Help & Tutorials", url: "https://help.figma.com/hc/en-us", provider: "Figma" },
  graphql: { label: "GraphQL Learn", url: "https://graphql.org/learn/", provider: "GraphQL.org" },
  redis: { label: "Redis University", url: "https://redis.io/learn/", provider: "Redis" },
  terraform: { label: "Terraform Tutorials", url: "https://developer.hashicorp.com/terraform/tutorials", provider: "HashiCorp" },
  "system design": { label: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer", provider: "GitHub (Free)" },
  "distributed systems": { label: "MIT 6.824 Lectures", url: "https://pdos.csail.mit.edu/6.824/", provider: "MIT OpenCourseWare" },
  nlp: { label: "Hugging Face NLP Course", url: "https://huggingface.co/learn/nlp-course", provider: "Hugging Face" },
  llm: { label: "DeepLearning.AI Short Courses", url: "https://www.deeplearning.ai/short-courses/", provider: "DeepLearning.AI" },
  "a/b testing": { label: "Google Udacity A/B Testing", url: "https://www.udacity.com/course/ab-testing--ud257", provider: "Udacity (Free)" },
  cybersecurity: { label: "PortSwigger Web Security Academy", url: "https://portswigger.net/web-security", provider: "PortSwigger" },
  linux: { label: "Linux Journey", url: "https://linuxjourney.com/", provider: "Linux Journey" },
  git: { label: "Learn Git Branching", url: "https://learngitbranching.js.org/", provider: "Interactive" },
  playwright: { label: "Playwright Docs", url: "https://playwright.dev/docs/intro", provider: "Microsoft" },
  pandas: { label: "Kaggle Pandas Micro-Course", url: "https://www.kaggle.com/learn/pandas", provider: "Kaggle" },
  "scikit-learn": { label: "Scikit-Learn User Guide", url: "https://scikit-learn.org/stable/user_guide.html", provider: "Scikit-Learn" },
  "design systems": { label: "Material Design 3 Guidelines", url: "https://m3.material.io/", provider: "Google" },
  accessibility: { label: "MDN Accessibility Guide", url: "https://developer.mozilla.org/en-US/docs/Web/Accessibility", provider: "MDN" },
  "node.js": { label: "Node.js Learn", url: "https://nodejs.org/en/learn", provider: "Node.js" },
  fastapi: { label: "FastAPI Tutorial", url: "https://fastapi.tiangolo.com/tutorial/", provider: "FastAPI" },
  spark: { label: "PySpark Quickstart", url: "https://spark.apache.org/docs/latest/api/python/getting_started/index.html", provider: "Apache Spark" },
  java: { label: "Dev.java Learning", url: "https://dev.java/learn/", provider: "Oracle" },
  "c++": { label: "LearnCpp.com", url: "https://www.learncpp.com/", provider: "LearnCpp" },
};

export function getLearningResource(skill: string): { label: string; url: string; provider: string } {
  const key = skill.trim().toLowerCase();
  if (LEARNING_RESOURCES[key]) return LEARNING_RESOURCES[key];
  return {
    label: `Learn ${skill} free`,
    url: `https://www.freecodecamp.org/news/search/?query=${encodeURIComponent(skill)}`,
    provider: "freeCodeCamp",
  };
}
