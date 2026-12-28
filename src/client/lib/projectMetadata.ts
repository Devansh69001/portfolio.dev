import type { CertificateItem, ProjectItem, SkillItem } from "@shared/types";

export type ProjectCategory =
  | "All"
  | "AI / Machine Learning"
  | "Data & Analytics"
  | "Software Development"
  | "IoT & Prototyping";

export const CERTIFICATE_CATEGORIES = [
  "Awards & Research",
  "AI & Machine Learning",
  "Programming & Data",
  "Cloud & Serverless",
  "Web & Tools",
  "Events & Workshops",
] as const;

export type CertificateCategory = (typeof CERTIFICATE_CATEGORIES)[number];

export interface EnrichedProjectMeta {
  category: Exclude<ProjectCategory, "All">;
  /** Short badge shown on the card. */
  statusLabel: string;
  statusTone: "teal" | "gold" | "neutral";
  /** Individual, team, academic or hackathon work. */
  workType: string;
  period: string;
  problem: string;
  objective: string;
  contribution: string;
  /** Main stages, in the order data moves through them. */
  architecture: string[];
  features: string[];
  results: string[];
  limitations: string;
}

const PROJECT_META_BY_SLUG: Record<string, EnrichedProjectMeta> = {
  "icu-emergency-response-dashboard": {
    category: "Software Development",
    statusLabel: "1st place, IGNITE AI 2026",
    statusTone: "gold",
    workType: "College project exhibition",
    period: "Repository from Dec 2025, updated Dec 2026",
    problem:
      "ICU staff watch many beds at once. Bedside alarms are noisy and rarely say why they went off, and patient records sit in several places.",
    objective:
      "Turn each new reading into an alert that explains itself, and record who responded and how quickly.",
    contribution:
      "Built the dashboard, alert rules and documentation in the public repository, and presented the project at IGNITE AI 2026.",
    architecture: [
      "Readings entered or simulated",
      "Rule checks and 2-hour trend detection",
      "Explained alerts with sound",
      "Acknowledge and resolve",
      "Audit log and response tracker",
    ],
    features: [
      "Checks heart rate, SpO₂, blood pressure and temperature against configurable limits",
      "Warns about worsening trends before a limit is crossed, and marks readings older than 30 minutes as stale",
      "Reads uploaded documents locally and warns when one names a different patient",
      "Shift handover between clinicians and separate admin, doctor and nurse roles",
    ],
    results: [
      "First place at AI Project Carnival Day, DBIT, 13 March 2026",
      "108 automated tests in the repository",
    ],
    limitations:
      "Prototype with fictional patients. Readings are typed in or simulated, no bedside device is connected, and it has no medical approval. Alerts come from rules, not machine learning.",
  },
  trinetra: {
    category: "AI / Machine Learning",
    statusLabel: "SIH 2026 problem SIH26146",
    statusTone: "gold",
    workType: "Hackathon project, Team Sentinels",
    period: "2026",
    problem:
      "Bitcoin transactions show addresses, not people. Investigators need a way to connect transactions with network activity and decide what to look at first.",
    objective:
      "Rank suspicious entities, explain each ranking, and export evidence an analyst can check, all without internet access.",
    contribution:
      "Maintains the public repository with the pipeline, models and dashboard. The project was made for a Smart India Hackathon team entry; individual roles are not documented there.",
    architecture: [
      "Ingest and validate CSV, JSON or XML",
      "DuckDB store",
      "Entity, IP and graph linking",
      "73-feature store",
      "XGBoost and isolation forest",
      "Ranked alerts with SHAP reasons",
      "FastAPI and React dashboard",
    ],
    features: [
      "Link analysis graph, watchlists and case workflow for analysts",
      "Seven modelled laundering and fraud patterns, such as mixers and peeling chains",
      "Evidence export with SHA-256 hashes",
      "Runs fully offline and listens only on the local machine",
    ],
    results: [
      "98% precision in the top 100 alerts on the project's synthetic benchmark",
      "PR-AUC 0.475 against a 0.036 baseline on the same synthetic data",
      "219 automated tests in the repository",
    ],
    limitations:
      "Every label comes from the project's own data generator, so the scores show pattern recovery, not real-world accuracy. Linking an IP to a wallet is a lead, never an identification.",
  },
  "ai-powered-vertical-erp": {
    category: "Software Development",
    statusLabel: "Final-year major project",
    statusTone: "teal",
    workType: "Academic team of four",
    period: "Jul 2026 – present (AY 2026–27)",
    problem:
      "For a CCTV installer, stock does not just leave a warehouse. It travels on a van, gets installed, comes back, and sometimes comes back broken. Generic ERPs record all of that as one stock issue.",
    objective:
      "Model that full loop, so stock, jobs, invoices and technician payments always agree.",
    contribution:
      "Team member and maintainer of the public repository. The report does not divide the work between the four authors, so it is credited to the team.",
    architecture: [
      "Next.js and Material UI screens",
      "NestJS API on Fastify",
      "Domain layer with no infrastructure imports",
      "Append-only stock ledger",
      "PostgreSQL through Prisma",
    ],
    features: [
      "Consignments: issue stock to a technician, record what was installed, returned or defective, then reconcile",
      "Technician settlement stays blocked until the stock reconciles",
      "Procurement, quotations, GST invoicing, contracts and automation rules",
      "One pricing and tax engine behind every document",
    ],
    results: ["899 automated tests reported in the README, with API tests against a real PostgreSQL database"],
    limitations:
      "In development, not deployed. The AI and document-reading features have connection points in the code but no provider is configured. The screenshot shows seed data.",
  },
  evidencerag: {
    category: "AI / Machine Learning",
    statusLabel: "Open source, MIT",
    statusTone: "neutral",
    workType: "Personal project",
    period: "Sep 2026",
    problem:
      "Chatbots answer confidently even when the documents say nothing about the question, and it is hard to check where an answer came from.",
    objective: "Answer only from the uploaded documents, show the exact source, and decline when the evidence is weak.",
    contribution: "Sole author of the commits in the public repository.",
    architecture: [
      "Parse and chunk PDF, DOCX or TXT",
      "Vector search and BM25",
      "Rank fusion and cross-encoder rerank",
      "Evidence strength check",
      "Answer with verified quotes",
    ],
    features: [
      "Citations open the original file at the cited page",
      "Quotes are checked against the source text before they are shown",
      "Declines to answer when evidence is too weak",
      "Works with OpenAI-compatible models, Ollama or no model at all",
    ],
    results: [
      "On its 54-question benchmark: Recall@5 100%, MRR 0.964, 85% of answers correct",
      "Declined 88% of the questions that had no answer in the documents",
      "75 automated tests in the repository",
    ],
    limitations:
      "The benchmark is small, using five documents written for it, and the recorded run used the built-in extractive mode. Scanned PDFs are not supported.",
  },
  dataforge: {
    category: "Data & Analytics",
    statusLabel: "Open source, MIT",
    statusTone: "neutral",
    workType: "Personal project",
    period: "Sep – Dec 2026",
    problem:
      "Raw business data arrives in different formats with missing, duplicate and invalid rows. Loading it straight into reports hides those problems.",
    objective:
      "Build a repeatable pipeline that catches bad rows, keeps them with the reason, and produces tables people can trust.",
    contribution: "Sole author of the commits in the public repository.",
    architecture: [
      "Six sources: CSV, JSON, NDJSON, REST and logs",
      "Bronze",
      "76 quality rules and quarantine",
      "Silver",
      "Gold",
      "PostgreSQL and dbt marts",
      "FastAPI and Streamlit",
    ],
    features: [
      "Rejected rows are kept with the rule that failed, the source and the batch",
      "25-task Airflow DAG with retries and monitoring tables",
      "Rerunning a batch does not create duplicates",
      "Schema drift detection at ingestion",
    ],
    results: [
      "About 1.13 million synthetic rows processed",
      "41 pytest tests and 68 dbt tests in the repository",
    ],
    limitations: "Runs on one machine with synthetic data. It is batch only, with no streaming.",
  },
  flowmesh: {
    category: "Software Development",
    statusLabel: "Working prototype",
    statusTone: "neutral",
    workType: "Personal project",
    period: "Sep – Dec 2026",
    problem:
      "Chaining AI calls and HTTP requests in scripts makes failures hard to see, retry or stop.",
    objective: "Let people draw a workflow, run it, and see exactly what each step did.",
    contribution: "Sole author of the commits in the public repository.",
    architecture: [
      "Next.js canvas editor",
      "FastAPI service",
      "Graph checks",
      "Execution engine",
      "Seven node types",
      "Run history in PostgreSQL",
    ],
    features: [
      "Retries, timeouts and cancellation for each step",
      "Expressions run in a restricted evaluator, without Python's eval",
      "HTTP steps block requests to internal addresses",
      "Works with OpenAI, Ollama or a built-in mock provider",
    ],
    results: ["242 automated tests in the repository", "12 of 12 documented reliability cases pass"],
    limitations:
      "Uses the mock AI provider by default. Access is a shared key without user accounts, runs do not survive a server restart, and loops are not supported.",
  },
  sqlpilot: {
    category: "Data & Analytics",
    statusLabel: "Working prototype",
    statusTone: "neutral",
    workType: "Personal project",
    period: "Sep – Dec 2026",
    problem:
      "Business users have questions about their data but do not write SQL, and letting a language model query a database directly is risky.",
    objective: "Turn plain-English questions into SQL that is checked before it runs and can only read data.",
    contribution: "Sole author of the commits in the public repository.",
    architecture: [
      "Question screening",
      "Schema lookup",
      "LLM writes SQL",
      "Syntax tree validation",
      "Safety checks",
      "Read-only PostgreSQL role",
      "Chart and explanation",
    ],
    features: [
      "Eight safety layers, including a database role that cannot write",
      "Failed queries go back to the model with the error, within a retry limit",
      "Picks a chart type and explains the query",
      "Runs with a local model through Ollama",
    ],
    results: [
      "70.7% correct results on a 58-question benchmark with qwen2.5-coder 7B, up from 63.8%",
      "90.9% of 22 adversarial inputs handled safely in the first recorded run",
    ],
    limitations:
      "A valid query can still answer the wrong question, so results need checking. On a laptop without a GPU one answer takes 30 to 120 seconds.",
  },
  "ai-virtual-ceo-nceambt-2025": {
    category: "AI / Machine Learning",
    statusLabel: "Presented at NCEAMBT 2025",
    statusTone: "teal",
    workType: "Academic research",
    period: "2025",
    problem:
      "Companies already use AI for forecasting and reporting. How far could the same tools go into strategic decisions, and where should a person stay in charge?",
    objective: "Propose a framework for an AI decision-maker and test the idea with a small simulation.",
    contribution: "First author of the paper, author of the Python prototype and presenter at the conference.",
    architecture: ["Input layer: company and market data", "Processing layer: scoring", "Decision layer: recommendation"],
    features: [
      "A Python class that scores revenue, expenses and competition for each quarter",
      "Recommends cutting costs, growing or staying balanced",
      "Discussion of ethics, accountability and human oversight",
    ],
    results: ["Presented at NCEAMBT 2025, 26–27 September 2025, paper ID P042"],
    limitations:
      "A concept study. The prototype uses simple rules, some random values and example numbers. It was not trained or tested on company data.",
  },
  "gesture-controlled-iot-car": {
    category: "IoT & Prototyping",
    statusLabel: "Ideathon prototype",
    statusTone: "neutral",
    workType: "Hackathon team",
    period: "May 2024",
    problem: "Remote-controlled vehicles usually need a joystick. Hand gestures can be a more natural control.",
    objective: "Drive a small car by tilting a hand.",
    contribution: "Built and demonstrated with a team. Individual roles were not recorded.",
    architecture: ["Hand movement sensed", "Wireless link", "Arduino", "Motor driver", "Four-wheel chassis"],
    features: ["Hand gestures mapped to direction", "Wireless control", "On-board LCD module"],
    results: ["Shown at the AARAMBH-2024 Ideathon, DBIT, 7–8 May 2024"],
    limitations: "A demonstration model. The source code and circuit diagram are not published.",
  },
  "machine-learning-dataset-notebooks": {
    category: "Data & Analytics",
    statusLabel: "Coursework",
    statusTone: "neutral",
    workType: "Individual coursework",
    period: "Mar 2025",
    problem: "Practise the full path from raw table to evaluated model on two well-known datasets.",
    objective: "Clean the data, explore it with plots, train a model and measure it.",
    contribution: "Individual work.",
    architecture: ["Load and clean", "Explore with plots", "Train", "Evaluate on held-out data"],
    features: [
      "Breast cancer classification with a random forest",
      "Used-car price prediction with linear regression",
    ],
    results: [
      "Breast cancer: 96.5% test accuracy (110 of 114)",
      "Car price: R² 0.60, mean absolute error 2.03",
    ],
    limitations: "Early learning notebooks with a single train/test split and no cross-validation.",
  },
};

/** Slugs used before the projects were split up; old links still open the right page. */
export const RENAMED_PROJECT_SLUGS: Record<string, string> = {
  "trinetra-sih-concept": "trinetra",
  "dataforge-evidencerag-concepts": "evidencerag",
};

export function getEnrichedProjectMeta(project: ProjectItem): EnrichedProjectMeta {
  const known = PROJECT_META_BY_SLUG[project.slug];
  if (known) return known;

  const techJoined = project.technologies.join(" ").toLowerCase();
  let category: Exclude<ProjectCategory, "All"> = "Software Development";
  if (/arduino|iot|sensor|embedded|motor/.test(techJoined)) {
    category = "IoT & Prototyping";
  } else if (/pandas|tableau|power bi|analytics|matplotlib|sql|data/.test(techJoined)) {
    category = "Data & Analytics";
  } else if (/machine learning|\bai\b|deep learning|nlp|\brag\b|llm/.test(techJoined)) {
    category = "AI / Machine Learning";
  }

  // Projects added in the CMS have only a description, so the optional parts stay empty.
  return {
    category,
    statusLabel: project.liveUrl ? "Live" : "Project",
    statusTone: "neutral",
    workType: "",
    period: "",
    problem: project.description,
    objective: "",
    contribution: "",
    architecture: [],
    features: [],
    results: [],
    limitations: "",
  };
}

export function categorizeCertificate(cert: CertificateItem): CertificateCategory {
  const stored = CERTIFICATE_CATEGORIES.find((name) => name === cert.category);
  if (stored) return stored;

  const text = `${cert.name} ${cert.issuingOrg} ${cert.description}`.toLowerCase();
  if (/paper|first place|first rank|1st place|1st rank/.test(text)) return "Awards & Research";
  if (/aws|serverless|lambda|cloud/.test(text)) return "Cloud & Serverless";
  if (/web development|full stack|jira/.test(text)) return "Web & Tools";
  if (/machine learning|deep learning|\bai\b/.test(text)) return "AI & Machine Learning";
  if (/matlab|data|python|tableau|power bi|sql/.test(text)) return "Programming & Data";
  return "Events & Workshops";
}

export type SkillGroupName =
  | "Programming & Development"
  | "AI & Machine Learning"
  | "Data & Analytics"
  | "Web Development"
  | "Cloud & Tools"
  | "IoT & Prototyping";

export const SKILL_GROUP_ORDER: SkillGroupName[] = [
  "Programming & Development",
  "AI & Machine Learning",
  "Data & Analytics",
  "Web Development",
  "Cloud & Tools",
  "IoT & Prototyping",
];

export function groupSkillDomain(skill: SkillItem): {
  group: SkillGroupName;
  track: "Built with Projects" | "Coursework & Training" | "Currently Learning";
  targetHref: string;
} {
  const name = skill.name.toLowerCase();
  const cat = skill.category.toLowerCase();

  let group: SkillGroupName = "Programming & Development";
  if (/iot|arduino|embedded/.test(name)) {
    group = "IoT & Prototyping";
  } else if (/aws|cloud|lambda|jira|github|tools/.test(name)) {
    group = "Cloud & Tools";
  } else if (/django|frontend|html|bootstrap|web/.test(name)) {
    group = "Web Development";
  } else if (/analytics|tableau|power bi|sql|database|data engineering/.test(name)) {
    group = "Data & Analytics";
  } else if (/machine learning|deep learning|matlab|ai|research|rag|llm/.test(name)) {
    group = "AI & Machine Learning";
  }

  let track: "Built with Projects" | "Coursework & Training" | "Currently Learning" = "Coursework & Training";
  if (cat.includes("learning") || name.includes("currently")) {
    track = "Currently Learning";
  } else if (cat.includes("built") || cat.includes("research")) {
    track = "Built with Projects";
  }

  let targetHref = "#projects";
  if (/aws|matlab|jira|analytics|tableau/.test(name)) targetHref = "#certificates";
  if (/research|virtual ceo/.test(name)) targetHref = "#research";

  return { group, track, targetHref };
}

export interface TimelineMilestone {
  id: string;
  dateLabel: string;
  title: string;
  organisation: string;
  kind: "Academic" | "Project" | "Research" | "Competition" | "Certification" | "Event";
  summary: string;
  evidenceNote: string;
}

export const CHRONOLOGICAL_JOURNEY_MILESTONES: TimelineMilestone[] = [
  {
    id: "j-dbit-start",
    dateLabel: "2023 — Present",
    title: "B.E. Artificial Intelligence & Data Science",
    organisation: "Don Bosco Institute of Technology, Bengaluru (VTU)",
    kind: "Academic",
    summary:
      "Started the degree and the coursework in programming, databases and machine learning that everything below builds on.",
    evidenceNote: "CGPA 8.5/10, self-reported",
  },
  {
    id: "j-techkriti-24",
    dateLabel: "14–17 Mar 2024",
    title: "Techkriti'24 at IIT Kanpur",
    organisation: "Students' Gymkhana, IIT Kanpur",
    kind: "Competition",
    summary:
      "Completed two festival projects, Stock Investment and Startup Workshop.",
    evidenceNote: "2 certificates",
  },
  {
    id: "j-aarambh-24",
    dateLabel: "7–8 May 2024",
    title: "Gesture-controlled car at AARAMBH-2024",
    organisation: "Don Bosco Institute of Technology, Bengaluru",
    kind: "Competition",
    summary:
      "First hardware build: a four-wheel car driven by hand gestures, made with a team for the Ideathon.",
    evidenceNote: "Certificate and photo",
  },
  {
    id: "j-bi-24",
    dateLabel: "13–14 Sep 2024",
    title: "Tableau and Power BI workshop",
    organisation: "AI & DS Department, DBIT",
    kind: "Certification",
    summary:
      "Two days on building interactive dashboards.",
    evidenceNote: "Certificate",
  },
  {
    id: "j-python-ml-25",
    dateLabel: "Dec 2024 — Jun 2025",
    title: "Python and machine learning foundations",
    organisation: "Infosys Springboard and Vodafone Idea Foundation / VOIS",
    kind: "Certification",
    summary:
      "Five courses in Python, data structures, association analysis and machine learning, plus two first notebooks on GitHub.",
    evidenceNote: "5 certificates",
  },
  {
    id: "j-mathworks-25",
    dateLabel: "Sep 2025",
    title: "MATLAB, machine learning and deep learning",
    organisation: "MathWorks Training Services",
    kind: "Certification",
    summary:
      "Finished three MathWorks Onramp courses.",
    evidenceNote: "3 certificates",
  },
  {
    id: "j-nceambt-25",
    dateLabel: "26–27 Sep 2025",
    title: "First conference paper",
    organisation: "NCEAMBT 2025, Sree Siddaganga College, Tumakuru",
    kind: "Research",
    summary:
      "Presented \"Artificial Intelligence as a Virtual CEO\" with a Python prototype.",
    evidenceNote: "Certificate of Presentation",
  },
  {
    id: "j-aws-25",
    dateLabel: "Nov 2025",
    title: "AWS serverless and JIRA courses",
    organisation: "Infosys Springboard",
    kind: "Certification",
    summary:
      "Four courses on AWS Lambda and serverless design, and one on JIRA administration.",
    evidenceNote: "5 certificates",
  },
  {
    id: "j-ignite-26",
    dateLabel: "13 Mar 2026",
    title: "First place at IGNITE AI 2026",
    organisation: "Don Bosco Institute of Technology, Bengaluru",
    kind: "Project",
    summary:
      "Won the AI Project Carnival Day exhibition with the ICU dashboard.",
    evidenceNote: "Award certificate",
  },
  {
    id: "j-cyseck-26",
    dateLabel: "17 Mar 2026",
    title: "CySecK Annual Cybersecurity Conference",
    organisation: "CySecK, Bengaluru",
    kind: "Event",
    summary:
      "Attended the 2025–26 conference as a student.",
    evidenceNote: "Photos",
  },
  {
    id: "j-solveexpo-26",
    dateLabel: "30 Mar 2026",
    title: "First rank at SolveExpo '26",
    organisation: "Jai Narain College of Technology, Bhopal",
    kind: "Competition",
    summary:
      "First rank in a problem-solving and startup innovation competition.",
    evidenceNote: "Certificate, trophy and photo",
  },
  {
    id: "j-build-26",
    dateLabel: "Jul 2026 — Present",
    title: "Final-year project and open-source builds",
    organisation: "DBIT and personal work",
    kind: "Project",
    summary:
      "Started Vertical ERP with a team of four, prepared Trinetra for Smart India Hackathon 2026, and published EvidenceRAG, DataForge, FlowMesh and SQLPilot.",
    evidenceNote: "Public GitHub repositories",
  },
];
