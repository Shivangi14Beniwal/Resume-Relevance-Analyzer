// A curated dictionary of recognizable technical skills/tools, used to
// extract skills from resume text, GitHub repo data, and job descriptions.
// Matching is deterministic (word-boundary, case-insensitive) — nothing here
// is inferred or guessed, only detected if the term literally appears.

export const ALIASES = {
  js: "JavaScript",
  javascript: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
  py: "Python",
  python: "Python",
  "c++": "C++",
  cpp: "C++",
  "c#": "C#",
  csharp: "C#",
  java: "Java",
  golang: "Go",
  go: "Go",
  rust: "Rust",
  kotlin: "Kotlin",
  swift: "Swift",
  php: "PHP",
  ruby: "Ruby",
  scala: "Scala",
  r: "R",
  matlab: "MATLAB",
  html: "HTML",
  html5: "HTML",
  css: "CSS",
  css3: "CSS",
  sql: "SQL",
  nosql: "NoSQL",

  react: "React",
  reactjs: "React",
  "react.js": "React",
  "next.js": "Next.js",
  nextjs: "Next.js",
  vue: "Vue.js",
  "vue.js": "Vue.js",
  angular: "Angular",
  svelte: "Svelte",
  redux: "Redux",
  tailwind: "Tailwind CSS",
  tailwindcss: "Tailwind CSS",
  bootstrap: "Bootstrap",
  "framer motion": "Framer Motion",
  jquery: "jQuery",

  node: "Node.js",
  "node.js": "Node.js",
  nodejs: "Node.js",
  express: "Express.js",
  "express.js": "Express.js",
  django: "Django",
  flask: "Flask",
  fastapi: "FastAPI",
  spring: "Spring Boot",
  "spring boot": "Spring Boot",
  laravel: "Laravel",
  "ruby on rails": "Ruby on Rails",
  rails: "Ruby on Rails",
  graphql: "GraphQL",
  "rest api": "REST APIs",
  "rest apis": "REST APIs",
  restful: "REST APIs",
  websocket: "WebSockets",
  websockets: "WebSockets",
  grpc: "gRPC",

  mongodb: "MongoDB",
  mongo: "MongoDB",
  postgresql: "PostgreSQL",
  postgres: "PostgreSQL",
  mysql: "MySQL",
  sqlite: "SQLite",
  redis: "Redis",
  firebase: "Firebase",
  supabase: "Supabase",
  dynamodb: "DynamoDB",
  elasticsearch: "Elasticsearch",
  cassandra: "Cassandra",
  prisma: "Prisma",

  aws: "AWS",
  "amazon web services": "AWS",
  azure: "Azure",
  gcp: "Google Cloud",
  "google cloud": "Google Cloud",
  docker: "Docker",
  kubernetes: "Kubernetes",
  k8s: "Kubernetes",
  terraform: "Terraform",
  jenkins: "Jenkins",
  "ci/cd": "CI/CD",
  cicd: "CI/CD",
  nginx: "Nginx",
  vercel: "Vercel",
  netlify: "Netlify",
  heroku: "Heroku",
  linux: "Linux",
  bash: "Bash",
  git: "Git",
  github: "GitHub",
  "github actions": "GitHub Actions",
  gitlab: "GitLab",

  pandas: "Pandas",
  numpy: "NumPy",
  "scikit-learn": "Scikit-learn",
  sklearn: "Scikit-learn",
  tensorflow: "TensorFlow",
  pytorch: "PyTorch",
  keras: "Keras",
  opencv: "OpenCV",
  "machine learning": "Machine Learning",
  "deep learning": "Deep Learning",
  nlp: "NLP",
  "natural language processing": "NLP",
  "computer vision": "Computer Vision",
  "data analysis": "Data Analysis",
  "data visualization": "Data Visualization",
  matplotlib: "Matplotlib",
  "power bi": "Power BI",
  tableau: "Tableau",
  excel: "Excel",

  android: "Android",
  ios: "iOS",
  flutter: "Flutter",
  "react native": "React Native",
  "dart": "Dart",

  figma: "Figma",
  "ui/ux": "UI/UX Design",
  "ui design": "UI/UX Design",
  "ux design": "UI/UX Design",

  jira: "Jira",
  agile: "Agile",
  scrum: "Scrum",
  "system design": "System Design",
  microservices: "Microservices",
  "data structures": "Data Structures & Algorithms",
  algorithms: "Data Structures & Algorithms",
  oop: "OOP",
  testing: "Testing",
  jest: "Jest",
  pytest: "Pytest",
  selenium: "Selenium",
  webpack: "Webpack",
  vite: "Vite",
};

export const CANONICAL_SKILLS = Array.from(new Set(Object.values(ALIASES))).sort();

// Build word-boundary regex patterns once, longest phrases first so multi-word
// terms (e.g. "rest api") are not shadowed by single-word substrings.
const sortedAliasKeys = Object.keys(ALIASES).sort((a, b) => b.length - a.length);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Note: deliberately no "g" flag — these are reused across many .test()
// calls and a global flag would make .test() stateful (alternating
// true/false via lastIndex) across repeated calls on different inputs.
const compiledPatterns = sortedAliasKeys.map((key) => ({
  canonical: ALIASES[key],
  regex: new RegExp(`(?<![\\w.+#])${escapeRegex(key)}(?![\\w])`, "i"),
}));

/**
 * Extract the set of recognized canonical skills present in a block of text.
 * Returns a Set<string> of canonical skill names. No invention — a skill is
 * only returned if its literal text (or a known alias) is found.
 */
export function extractSkillsFromText(text) {
  const found = new Set();
  if (!text) return found;
  for (const { canonical, regex } of compiledPatterns) {
    if (regex.test(text)) found.add(canonical);
  }
  return found;
}
