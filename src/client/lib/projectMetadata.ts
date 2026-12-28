import type { CertificateItem, ProjectItem, SkillItem } from "@shared/types";

export type ProjectCategory =
  | "All"
  | "AI / Machine Learning"
  | "Data & Analytics"
  | "Software Development"
  | "IoT & Prototyping";

export type CertificateCategory =
  | "All"
  | "Awards & Research"
  | "ML & Data Science"
  | "Cloud & Serverless"
  | "Web & Tools";

export interface EnrichedProjectMeta {
  category: Exclude<ProjectCategory, "All">;
  evidenceStatus: string;
  evidenceTone: "teal" | "gold" | "neutral";
  problem: string;
  contribution: string;
  features: string[];
  limitations: string;
  architectureVersions?: Array<{
    source: string;
    stack: string;
    note: string;
  }>;
  collaborationNote?: string;
}

const PROJECT_META_BY_SLUG: Record<string, EnrichedProjectMeta> = {
  "icu-emergency-response-dashboard": {
    category: "Software Development",
    evidenceStatus: "VERIFIED 1ST PLACE AWARD",
    evidenceTone: "gold",
    problem:
      "Intensive Care Unit teams track continuous patient observations, equipment readiness, and care workflows across fragmented records, slowing clinical situational awareness.",
    contribution:
      "Designed and documented a modular multi-role ICU management architecture (Staff, Patients, Doctor Services, Nurse Services, Equipment, and Reporting) and presented the live prototype at DBIT IGNITE AI 2026.",
    features: [
      "Six service domains: Staff, Patients, Doctor Services, Nurse Services, Equipment, and Reporting",
      "REST API endpoints documented with Swagger / OpenAPI specifications",
      "JWT-based authentication & role-scoped administrative workflows",
      "Responsive monitoring interface built around Bootstrap 5 templates",
    ],
    limitations:
      "Award certificate confirms 1st Place at DBIT AI Project Carnival Day (13 Mar 2026); LinkedIn associates the win with this project. Public GitHub documentation describes Django/MySQL while a LinkedIn post describes PostgreSQL/WebSockets—canonical deployment & clinical pilot benchmarks are pending.",
    architectureVersions: [
      {
        source: "GitHub Repository Documentation (I.C.U-Management-System)",
        stack: "Django, Django REST Framework, MySQL (Django ORM), HTML/CSS/JS, Bootstrap 5, JWT, OpenAPI",
        note: "Primary inspectable documentation across 6 modular healthcare service areas.",
      },
      {
        source: "Public Project Update (LinkedIn)",
        stack: "Django backend, ML prediction layer, PostgreSQL, WebSockets, real-time alert stream",
        note: "Reported extended iteration; awaits consolidated source commit verification.",
      },
    ],
    collaborationNote:
      "Healthcare stakeholder discussions noted with Regency Healthcare & Cardiology in a public project update. Formal MoU, second hospital details, and disbursement/pilot documentation remain under verification.",
  },
  "ai-virtual-ceo-nceambt-2025": {
    category: "AI / Machine Learning",
    evidenceStatus: "VERIFIED CONFERENCE PRESENTATION",
    evidenceTone: "teal",
    problem:
      "Modern organizations generate high-volume financial, operational, and market telemetry, raising a research question on how far executive decision workflows can be modeled algorithmically without compromising governance.",
    contribution:
      "Authored the research paper, presented the 15-slide NCEAMBT 2025 conference deck (Paper ID: P042), and implemented the modular Python `VirtualCEO` simulation prototype comparing downturn vs. growth recommendations.",
    features: [
      "Three-layer architecture: Input Layer -> Analytics/ML/NLP Processing Layer -> Decision Layer",
      "Object-oriented Python `VirtualCEO` class evaluating profit, competition, and growth scores",
      "Scenario outputs contrast cost-reduction survival paths with high-ROI expansion strategies",
      "Explicit human-in-the-loop ethical governance framework highlighting empathy & accountability limits",
    ],
    limitations:
      "Conceptual framework and synthetic/illustrative scenario simulation rather than an autonomous production enterprise system; conference presentation is verified by certificate while official proceedings indexing and final author/adviser metadata remain unverified.",
  },
  "gesture-controlled-iot-car": {
    category: "IoT & Prototyping",
    evidenceStatus: "IDEATHON PROTOTYPE",
    evidenceTone: "teal",
    problem:
      "Conventional rover navigation relies on rigid wired controllers or manual joysticks instead of natural human kinematic gesture input.",
    contribution:
      "Collaborated on the team hardware/embedded prototype presented at DBIT AARAMBH-2024 Ideathon, translating hand movement telemetry into directional motor actuation.",
    features: [
      "Hand-gesture motion capture & encoding",
      "Wireless command transmission to vehicle receiver",
      "Arduino microcontroller motor-driver actuation across a four-wheel chassis",
    ],
    limitations:
      "AARAMBH-2024 participation (7–8 May 2024) is verified by official certificate and prototype photo; dedicated source repository and formal shortlist letter are pending attachment.",
  },
  "machine-learning-dataset-notebooks": {
    category: "Data & Analytics",
    evidenceStatus: "VERIFIED PUBLIC REPO",
    evidenceTone: "neutral",
    problem:
      "Exploring structured exploratory data analysis (EDA), feature visualization, and regression modeling workflows across tabular biomedical and pricing datasets.",
    contribution:
      "Maintained two Jupyter exploratory notebooks (`Cancer Dataset Visualization` and `Car Dataset Visualization`) alongside `car_data.csv` and serialized regression artifact `lrmodel.sav`.",
    features: [
      "Cancer dataset visualization & exploratory statistical plots",
      "Car valuation dataset exploration paired with saved `lrmodel.sav` artifact",
      "Reproducible Python / Pandas / Matplotlib notebook workflow on public GitHub",
    ],
    limitations:
      "Exploratory coursework artifact; formal dataset license citations, cross-validation splits, and audited benchmark metrics are being documented.",
  },
  "trinetra-sih-concept": {
    category: "AI / Machine Learning",
    evidenceStatus: "IN PROGRESS — CONCEPT REPO",
    evidenceTone: "neutral",
    problem:
      "Exploring anomaly detection and pattern intelligence across public Bitcoin transaction traffic for fraud/risk triage.",
    contribution:
      "Defined initial Smart India Hackathon concept framing and initialized public GitHub placeholder repository `Trinetra` under `@Devansh69001`.",
    features: [
      "Concept scope focused on crypto-transaction traffic heuristics & anomaly flagging",
      "Initialized repository placeholder reserved for structured source upload",
    ],
    limitations:
      "Repository page currently contains no source implementation or SIH selection documentation; listed transparently as work in progress.",
  },
  "dataforge-evidencerag-concepts": {
    category: "Data & Analytics",
    evidenceStatus: "IN PROGRESS — CONCEPT SUITE",
    evidenceTone: "neutral",
    problem:
      "Bridging evidence-grounded retrieval-augmented generation (EvidenceRAG), data pipeline workflows (DataForge), workflow automation (FlowMesh), and ERP inventory logic.",
    contribution:
      "Initialized modular concept repositories (`EvidenceRAG`, `DataForge`, `FlowMesh`, `AI-Powered-ERP-Inventory-Management-System`) for active coursework & engineering sprints.",
    features: [
      "Target architecture explorations across ETL data lineage, grounded document QA, and workflow orchestration",
      "Clear separation from verified completed deliverables pending source commits and demos",
    ],
    limitations:
      "Repositories currently represent initialized engineering tracks without public source commits or deployed endpoints.",
  },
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
  } else if (/machine learning|ai|deep learning|nlp|rag|llm/.test(techJoined)) {
    category = "AI / Machine Learning";
  }

  return {
    category,
    evidenceStatus: project.githubUrl ? "ACTIVE ENTRY" : "DRAFT / SLOT",
    evidenceTone: "neutral",
    problem: project.description,
    contribution: "Documented directly via the Portfolio Admin CMS.",
    features: project.technologies.length > 0 ? [`Built around ${project.technologies.join(", ")}`] : [],
    limitations: project.liveUrl
      ? "Live link and repository verified by portfolio maintainer."
      : "Live deployment link not yet attached.",
  };
}

export function categorizeCertificate(cert: CertificateItem): Exclude<CertificateCategory, "All"> {
  const text = `${cert.name} ${cert.issuingOrg} ${cert.description}`.toLowerCase();
  if (/nceambt|paper|ignite|solveexpo|first place|first rank/.test(text)) {
    return "Awards & Research";
  }
  if (/aws|serverless|lambda/.test(text)) {
    return "Cloud & Serverless";
  }
  if (/web development|full stack|tableau|power bi|jira|ai skills passport/.test(text)) {
    return "Web & Tools";
  }
  if (/machine learning|deep learning|matlab|data science|association|python/.test(text)) {
    return "ML & Data Science";
  }
  return "Web & Tools";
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
  } else if (/machine learning|deep learning|matlab|ai|research/.test(name)) {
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
  kind: "Academic" | "Project" | "Research" | "Competition" | "Certification";
  summary: string;
  evidenceNote: string;
}

export const CHRONOLOGICAL_JOURNEY_MILESTONES: TimelineMilestone[] = [
  {
    id: "j-dbit-start",
    dateLabel: "2023 — Present",
    title: "B.E. Artificial Intelligence & Data Science",
    organisation: "Don Bosco Institute of Technology (DBIT), Bengaluru • VTU",
    kind: "Academic",
    summary:
      "Pursuing undergraduate engineering in AI & Data Science (self-reported CGPA 8.5/10), building depth across ML algorithms, relational databases, Python development, and systems architecture.",
    evidenceNote: "Public profile & DBIT certificates",
  },
  {
    id: "j-techkriti-24",
    dateLabel: "14–17 Mar 2024",
    title: "Techkriti'24 Project Certificates",
    organisation: "IIT Kanpur Students' Gymkhana",
    kind: "Certification",
    summary:
      "Awarded project-completion certificates for Stock Investment and Startup Workshop events at Techkriti'24.",
    evidenceNote: "2 completion certificates",
  },
  {
    id: "j-aarambh-24",
    dateLabel: "7–8 May 2024",
    title: "AARAMBH-2024 IoT Ideathon — Gesture-Controlled Car",
    organisation: "Don Bosco Institute of Technology, Bengaluru",
    kind: "Competition",
    summary:
      "Presented a team-built four-wheel wireless gesture-controlled vehicle powered by an Arduino motor control subsystem.",
    evidenceNote: "Ideathon participation certificate & hardware photo",
  },
  {
    id: "j-bi-24",
    dateLabel: "13–14 Sep 2024",
    title: "Interactive Dashboards with Tableau & Power BI",
    organisation: "DBIT — Dept. of AI & Data Science",
    kind: "Certification",
    summary:
      "Completed two-day hands-on workshop focused on visual analytics, KPI composition, and business intelligence storytelling.",
    evidenceNote: "Workshop certificate",
  },
  {
    id: "j-python-ml-25",
    dateLabel: "Dec 2024 — Jun 2025",
    title: "Python, Data Structures & Machine Learning Foundations",
    organisation: "Infosys Springboard & Vodafone Idea Foundation / VOIS",
    kind: "Certification",
    summary:
      "Completed Python for Data Science, Association Analysis using Python, DSA using Python Part 1, VOIS Intro to ML (ID: VFLMS25_131247), and Explore ML using Python.",
    evidenceNote: "5 verified course certificates",
  },
  {
    id: "j-mathworks-25",
    dateLabel: "1 & 14 Sep 2025",
    title: "MATLAB, Machine Learning & Deep Learning Onramps",
    organisation: "MathWorks Training Services",
    kind: "Certification",
    summary:
      "Completed all three self-paced numerical computing, ML, and deep learning tracks backed by 100% progress reports.",
    evidenceNote: "3 certificates + 100% progress reports",
  },
  {
    id: "j-nceambt-25",
    dateLabel: "26–27 Sep 2025",
    title: "National Conference Paper Presentation — NCEAMBT 2025",
    organisation: "Sree Siddaganga College of Arts, Science & Commerce, Tumakuru",
    kind: "Research",
    summary:
      "Presented Paper P042 \"Artificial Intelligence as a Virtual CEO: A Conceptual Framework and Prototype\" along with a 15-slide conference deck & Python simulation prototype.",
    evidenceNote: "AICTE-sponsored Presentation Certificate PDF + Paper",
  },
  {
    id: "j-aws-edunet-25",
    dateLabel: "Nov 2025 — 2026",
    title: "AWS Serverless Architecture, JIRA & Full-Stack AI Web Dev",
    organisation: "Infosys Springboard & Edunet Foundation / AICTE",
    kind: "Certification",
    summary:
      "Completed four AWS Serverless/Lambda architecture courses, JIRA Administration, and the Next Gen Employability Full Stack Web Development with AI Tools programme.",
    evidenceNote: "Course & employability certificates",
  },
  {
    id: "j-awards-26",
    dateLabel: "Mar 2026 & 2026",
    title: "First Place at DBIT IGNITE AI 2026 & First Rank at SolveExpo '26",
    organisation: "DBIT Bengaluru & JNCT Bhopal (Team Bio-Bots)",
    kind: "Project",
    summary:
      "Secured 1st Place at DBIT AI Project Carnival Day (associated with ICU Emergency Response Dashboard) and 1st Rank with Team Bio-Bots at SolveExpo '26.",
    evidenceNote: "2 verified 1st-place/1st-rank award certificates",
  },
];
