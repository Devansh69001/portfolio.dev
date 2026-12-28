-- Populate evidence-backed portfolio records analyzed from Devansh Gupta's
-- Portfolio Master File, NCEAMBT 2025 Certificate of Presentation, Research Paper PDFs,
-- and P.P.T(Confrence)-Devansh.pptx (Paper ID: P042).

UPDATE profile SET
  full_name = 'Devansh Gupta',
  professional_title = 'B.E. Artificial Intelligence & Data Science | AI/ML, Analytics, Data Engineering & IoT | Research and Innovation',
  short_intro = 'Bengaluru-based Artificial Intelligence & Data Science undergraduate at Don Bosco Institute of Technology (DBIT). Combining applied AI/ML, data analytics, IoT prototyping, and documented research systems.',
  about_heading = 'Engineering Journey & Applied Research',
  about_description = 'I am a Bachelor of Engineering student specializing in Artificial Intelligence and Data Science at Don Bosco Institute of Technology (DBIT), Bengaluru (VTU affiliation, 2023–Present; self-reported CGPA 8.5/10). My work spans machine learning, data analytics, data-oriented software development, IoT prototyping, and conference research—taking ideas from conceptual architecture through prototype implementation and presentation. Target roles: Data Analyst, Data Engineer, Business Analyst, AI Engineer, Machine Learning Engineer, and Python Developer.',
  my_journey = '2023–Present • B.E. in Artificial Intelligence & Data Science at Don Bosco Institute of Technology (DBIT), Bengaluru (VTU)
Mar–May 2024 • IIT Kanpur Techkriti''24 completions & DBIT AARAMBH-2024 IoT Ideathon (Gesture-Controlled Car prototype)
Sep 2024–Jun 2025 • DBIT Tableau & Power BI Dashboard Workshop; Infosys Springboard & Vodafone/VOIS Data Science and ML training
Sep 2025 • 100% MathWorks MATLAB, ML & Deep Learning Onramps; NCEAMBT 2025 paper presentation ("AI as a Virtual CEO")
Nov 2025–2026 • AWS Serverless/Lambda & Edunet Full-Stack AI Web Dev training; 1st Place at DBIT IGNITE AI 2026 & 1st Rank at SolveExpo ''26',
  my_interests = 'Artificial Intelligence & ML, Data Analytics & BI, Data Engineering, Executive Decision Systems, IoT Prototyping, Technical Research',
  location = 'Bengaluru, Karnataka, India',
  availability_status = 'B.E. AI & DS (2023–Present) • Target Roles: AI/ML, Data & Python',
  email = 'guptadevansh69690@gmail.com',
  hero_cta_label = 'Enter My World',
  updated_at = datetime('now')
WHERE id = 1;

UPDATE portfolio_settings SET
  site_title = 'Devansh Gupta — AI & Data Science Portfolio',
  site_description = 'Evidence-backed engineering portfolio of Devansh Gupta: healthcare & AI projects, NCEAMBT 2025 Virtual CEO research paper & presentation, verified awards, certificates, and skills.',
  hero_eyebrow = 'B.E. AI & Data Science • DBIT Bengaluru',
  nav_labels_json = '{"home":"Home","about":"About","skills":"Skills","projects":"Projects","experience":"Chronicle","contact":"Contact"}',
  contact_heading = 'Let''s Build & Research Together',
  contact_message = 'Open to entry-level roles, research collaborations, and engineering conversations across Data Analytics, Data Engineering, AI/ML, and Python development.',
  contact_form_labels_json = '{"name":"Your Name","email":"Email Address","message":"Message","submit":"Send Sketch Note"}',
  footer_text = '© 2026 Devansh Gupta • B.E. AI & Data Science, DBIT Bengaluru • Evidence Cut-off: 28 Dec 2026',
  assigned_project_slots = 6,
  assigned_certificate_slots = 11,
  updated_at = datetime('now')
WHERE id = 1;

DELETE FROM social_links;
INSERT INTO social_links (id, platform, label, url, is_visible, display_order) VALUES
  ('social-github', 'github', 'GitHub (@Devansh69001)', 'https://github.com/Devansh69001', 1, 1),
  ('social-linkedin', 'linkedin', 'LinkedIn — Devansh Gupta', 'https://www.linkedin.com/in/devansh-gupta-0617b6290', 1, 2),
  ('social-email', 'email', 'Email (guptadevansh69690@gmail.com)', 'mailto:guptadevansh69690@gmail.com', 1, 3),
  ('social-instagram', 'instagram', 'Instagram', '', 0, 4),
  ('social-website', 'website', 'Personal Website', '', 0, 5);

DELETE FROM skills;
INSERT INTO skills (
  id, name, category, proficiency_label, proficiency_level,
  description, icon_type, icon_value, is_visible, display_order
) VALUES
  ('skill-python', 'Python', 'Built with', 'Built with • Core Language', 0,
   'Evidenced by the modular Virtual CEO simulation class prototype (NCEAMBT 2025), Machine-Learning Jupyter notebooks (Cancer & Car datasets), and Infosys Springboard Python for Data Science, Association Analysis & DSA courses.',
   'sketch', 'code', 1, 1),
  ('skill-ml-ai', 'Machine Learning & AI', 'Built with', 'Built with & Certified', 0,
   'Evidenced by NCEAMBT 2025 Virtual CEO research paper & prototype, ML GitHub notebooks (lrmodel.sav), Vodafone/VOIS Introduction to ML (ID: VFLMS25_131247), Infosys Explore ML & ML Foundation certifications, and MathWorks ML/DL Onramps.',
   'sketch', 'sparkles', 1, 2),
  ('skill-django-drf', 'Django & REST APIs', 'Built with', 'Built with • Docs & Architecture', 0,
   'Evidenced by ICU Emergency Response Dashboard (1st Place, DBIT IGNITE AI 2026). Public repository documentation details Django, Django REST Framework, JWT auth, Swagger/OpenAPI docs, and 6 healthcare service modules.',
   'sketch', 'layers', 1, 3),
  ('skill-sql-db', 'SQL & Relational DBs', 'Built with', 'Built with • Schema Docs', 0,
   'Relational schema design documented across the ICU Management repository (MySQL via Django ORM and PostgreSQL real-time alerts iteration notes). Canonical deployment architecture is under final consolidation.',
   'sketch', 'database', 1, 4),
  ('skill-frontend', 'Frontend Fundamentals', 'Built with', 'Built with • UI Docs', 0,
   'HTML5, CSS3, JavaScript, and Bootstrap 5 workflows documented in I.C.U-Management-System alongside Edunet Foundation / AICTE Full-Stack Web Development with AI Tools programme training.',
   'sketch', 'palette', 1, 5),
  ('skill-iot', 'IoT & Arduino Prototyping', 'Built with', 'Built with • Ideathon Prototype', 0,
   'Team-built four-wheel Gesture-Controlled Car prototype presented at DBIT AARAMBH-2024 Ideathon (7–8 May 2024) mapping hand-gesture motion capture to wireless Arduino motor control.',
   'sketch', 'terminal', 1, 6),
  ('skill-analytics', 'Data Analytics & BI', 'Coursework & Training', 'Workshop & Exploratory Labs', 0,
   'Evidenced by the DBIT Interactive Dashboards with Tableau & Power BI workshop (Sep 2024), Matplotlib revenue/growth visualizations in the Virtual CEO prototype, and Jupyter dataset analysis.',
   'sketch', 'compass', 1, 7),
  ('skill-aws-lambda', 'AWS Serverless & Lambda', 'Coursework & Training', '4 Course Certificates', 0,
   'Completed four Infosys Springboard courses (Nov 2025): Serverless Architecture with AWS, Hands-on Serverless Architecture with AWS Lambda, Design Serverless Architecture, and TechA Developing Serverless Application in AWS.',
   'sketch', 'cloud', 1, 8),
  ('skill-matlab-dl', 'MATLAB & Deep Learning', 'Coursework & Training', 'MathWorks 100% Track', 0,
   'Completed MATLAB Onramp (1 Sep 2025), Machine Learning Onramp (14 Sep 2025), and Deep Learning Onramp (14 Sep 2025) backed by paired 100% completion progress reports.',
   'sketch', 'cube', 1, 9),
  ('skill-research', 'Research & Presentation', 'Research & Presentation', 'NCEAMBT 2025 Paper P042', 0,
   'Presented "Artificial Intelligence as a Virtual CEO: A Conceptual Framework and Prototype" (15-slide conference deck & manuscript) at AICTE-sponsored NCEAMBT 2025, Tumakuru (26–27 Sep 2025), plus 1st-place project pitches.',
   'sketch', 'nib', 1, 10),
  ('skill-agile-tools', 'JIRA, GitHub & API Docs', 'Coursework & Training', 'Certified & Repository Use', 0,
   'Evidenced by Infosys Springboard JIRA Administration certification (26 Nov 2025), public version-controlled repositories on GitHub (@Devansh69001), and OpenAPI/Swagger documentation.',
   'sketch', 'compass', 1, 11),
  ('skill-data-eng-rag', 'Data Engineering & GenAI', 'Currently Learning', 'Academic & Concept Repos', 0,
   'Currently deepening engineering depth across data pipelines, retrieval-augmented generation, and anomaly analytics through academic coursework and initialized repositories (DataForge, EvidenceRAG, Trinetra).',
   'sketch', 'globe', 1, 12);

DELETE FROM project_images;
DELETE FROM projects;
INSERT INTO projects (
  id, slug, title, description, technologies_json, thumbnail_key,
  video_url, live_url, github_url, is_featured, is_published, display_order
) VALUES
  ('project-icu-dashboard', 'icu-emergency-response-dashboard',
   'ICU Emergency Response Dashboard',
   'First-Place project at DBIT AI Project Carnival Day / IGNITE AI 2026 (13 March 2026). Explores centralized healthcare monitoring across Staff, Patients, Doctor Services, Nurse Services, Equipment, and Reporting modules with Swagger/OpenAPI endpoints and JWT auth. Repository documentation (I.C.U-Management-System) describes Django/DRF, MySQL ORM, and Bootstrap 5; a public LinkedIn update describes a Django + ML + PostgreSQL + WebSockets alert workflow, and healthcare collaboration discussions are noted with Regency Healthcare & Cardiology (status/pilot verification pending).',
   '["Python","Django","Django REST Framework","MySQL","PostgreSQL","Bootstrap 5","JWT","OpenAPI"]',
   NULL, '', '', 'https://github.com/Devansh69001/I.C.U-Management-System', 1, 1, 1),
  ('project-virtual-ceo', 'ai-virtual-ceo-nceambt-2025',
   'Artificial Intelligence as a Virtual CEO (NCEAMBT 2025)',
   'Three-layer conceptual framework and Python class-based prototype presented at the Two-Day National Conference "Exploring AI and ML for Better Tomorrow" (NCEAMBT 2025, Paper ID: P042, 26–27 Sep 2025, SSCASC Tumakuru; AICTE sponsored). Comprises (1) Input Layer (financial, operational, market & customer metrics), (2) Processing Layer (analytics, ML, NLP, strategy scoring), and (3) Decision Layer generating quarterly cost-cutting vs. expansion recommendations while advocating human-in-the-loop ethical governance. Research mentorship acknowledged across manuscript variants for Dr. Ranjini P S and Dr. Gowramma G.S. (DBIT).',
   '["Python","Matplotlib","Decision Systems","RL Concepts","NLP","Conceptual Framework"]',
   NULL, '', '', 'https://github.com/Devansh69001', 1, 1, 2),
  ('project-gesture-car', 'gesture-controlled-iot-car',
   'Gesture-Controlled IoT Car Prototype',
   'Team-built four-wheel vehicle prototype presented at DBIT AARAMBH-2024 Ideathon (7–8 May 2024; participation verified by certificate and project narrative shared publicly). Maps hand-gesture motion data through wireless transmission to an Arduino-based motor controller.',
   '["Arduino","IoT Prototyping","Wireless Control","Embedded Logic","Motor Driver"]',
   NULL, '', '', 'https://github.com/Devansh69001', 0, 1, 3),
  ('project-ml-notebooks', 'machine-learning-dataset-notebooks',
   'Machine-Learning Exploratory Notebooks',
   'Public GitHub repository hosting two exploratory Jupyter notebooks for Cancer Dataset Visualization and Car Dataset Visualization alongside car_data.csv and serialized regression model artifact lrmodel.sav. Documented transparently as exploratory ML coursework pending dataset provenance & benchmark cards.',
   '["Python","Jupyter Notebook","Pandas","Matplotlib","Regression Modeling"]',
   NULL, '', '', 'https://github.com/Devansh69001/Machine-Learning', 0, 1, 4),
  ('project-trinetra-sih', 'trinetra-sih-concept',
   'Trinetra — Crypto Anomaly Concept (In Progress)',
   'AI-oriented Bitcoin transaction traffic and crypto-anomaly monitoring concept initialized on GitHub under @Devansh69001. Public repository page exists as a placeholder for upcoming source implementation, documentation, and SIH stage records.',
   '["Python","Anomaly Detection Concept","AI Analytics","Repository Placeholder"]',
   NULL, '', '', 'https://github.com/Devansh69001/Trinetra', 0, 1, 5),
  ('project-concept-suite', 'dataforge-evidencerag-concepts',
   'DataForge, EvidenceRAG & ERP Concepts (In Progress)',
   'Active learning & engineering repository suite on GitHub (@Devansh69001) exploring document-grounded Q&A (EvidenceRAG), data engineering workflows (DataForge), workflow orchestration (FlowMesh), intelligent ERP inventory, and an earlier Kisan Sewa Telegram bot concept. Source code and benchmarks are currently in development.',
   '["Data Engineering","RAG Concepts","Workflow Automation","In Development"]',
   NULL, '', '', 'https://github.com/Devansh69001/EvidenceRAG', 0, 1, 6);

DELETE FROM experiences;
INSERT INTO experiences (
  id, title, organisation, start_date, end_date, description, supporting_image_key, is_visible, display_order
) VALUES
  ('exp-dbit-be',
   'B.E. — Artificial Intelligence & Data Science',
   'Don Bosco Institute of Technology (DBIT), Bengaluru (VTU)',
   '2023', 'Present',
   'Undergraduate engineering track (self-reported CGPA 8.5/10) combining machine learning, data analytics, relational databases, cloud/serverless coursework, IoT hardware prototyping, and national conference research presentation.',
   NULL, 1, 1),
  ('exp-applied-builder',
   'Applied AI, Software & Innovation Project Builder',
   'Academic Teams, Hackathons & Independent Work',
   '2024', 'Present',
   'Built & documented healthcare workflow systems (ICU Emergency Response Dashboard), IoT vehicle prototypes (Gesture-Controlled Car), and Python executive-decision simulations (Virtual CEO P042). External internship discussions/offers remain strictly separated from completed employment records pending formal verification.',
   NULL, 1, 2);

DELETE FROM achievements;
INSERT INTO achievements (
  id, title, description, date_label, supporting_image_key, is_visible, display_order
) VALUES
  ('ach-ignite-ai',
   'First Place — DBIT AI Project Carnival Day / IGNITE AI 2026',
   'Awarded 1st Place (backed by award & separate participation certificates) for presenting the ICU Emergency Response Dashboard project unifying patient, staff, equipment, and reporting workflows.',
   '13 Mar 2026', NULL, 1, 1),
  ('ach-solveexpo',
   'First Rank — SolveExpo ''26 (Team Bio-Bots)',
   'Certificate of Achievement awarded to Devansh Gupta representing Team Bio-Bots for securing 1st Rank at Jai Narain College of Technology (JNCT), Bhopal (corroborated by award certificate and stage trophy photographs).',
   '2026', NULL, 1, 2),
  ('ach-nceambt',
   'National Conference Paper Presenter — NCEAMBT 2025',
   'Presented Paper ID P042 ("Artificial Intelligence as a Virtual CEO: A Conceptual Framework and Prototype") at the AICTE-sponsored Two-Day National Conference, Sree Siddaganga College of Arts, Science & Commerce, Tumakuru.',
   '26–27 Sep 2025', NULL, 1, 3),
  ('ach-aarambh',
   'IoT Ideathon Presenter — AARAMBH-2024',
   'Participated at DBIT''s AARAMBH-2024 Ideathon with a four-wheel wireless Gesture-Controlled Car prototype (participation verified by official event certificate).',
   '7–8 May 2024', NULL, 1, 4),
  ('ach-events-misc',
   'Technical Workshops, Techkriti''24 & Event Participation',
   'Completed two IIT Kanpur Techkriti''24 project-completion certificates (Stock Investment & Startup Workshop, 14–17 Mar 2024), participated in L''Oréal Brandstorm 2026 (Certificate of Recognition), and attended CySeck Annual Cybersecurity Conference (Mar 2026).',
   '2024–2026', NULL, 1, 5);

DELETE FROM certificates;
INSERT INTO certificates (
  id, name, issuing_org, issue_date, description, credential_url, file_key, file_mime, is_visible, display_order
) VALUES
  ('cert-nceambt-presentation',
   'Certificate of Paper Presentation — NCEAMBT 2025',
   'Sree Siddaganga College of Arts, Science & Commerce (AICTE Sponsored)',
   '26–27 Sep 2025',
   'Official Certificate of Presentation for Paper P042: "Artificial Intelligence as a Virtual CEO: A Conceptual Framework and Prototype" at Two-Day National Conference NCEAMBT 2025, Tumakuru.',
   '', NULL, NULL, 1, 1),
  ('cert-nceambt-paper',
   'Conference Research Paper — AI as a Virtual CEO (Manuscript)',
   'Dept. of AI & Data Science, DBIT Bengaluru (Paper P042)',
   'Sep 2025',
   'Complete 3-page research paper detailing the 3-layer Virtual CEO conceptual framework, Python scenario prototype, and human-AI governance insights (presented at NCEAMBT 2025; formal proceedings indexing pending).',
   '', NULL, NULL, 1, 2),
  ('cert-ignite-award',
   'AI Project Carnival Day / IGNITE AI 2026 — First Place Award',
   'Don Bosco Institute of Technology, Bengaluru',
   '13 Mar 2026',
   'Award certificate & separate event participation certificate recognizing 1st Place for ICU Emergency Response Dashboard.',
   '', NULL, NULL, 1, 3),
  ('cert-solveexpo-award',
   'SolveExpo ''26 — First Rank Achievement (Team Bio-Bots)',
   'Jai Narain College of Technology (JNCT), Bhopal',
   '2026',
   'Certificate of Achievement awarded to Devansh Gupta with Team Bio-Bots for securing 1st Rank at SolveExpo ''26.',
   '', NULL, NULL, 1, 4),
  ('cert-vodafone-ml',
   'Introduction to Machine Learning (ID: VFLMS25_131247)',
   'Vodafone Idea Foundation / VOIS',
   '7 Mar 2025',
   'Verified course completion certificate in foundational machine learning (Credential ID: VFLMS25_131247).',
   '', NULL, NULL, 1, 5),
  ('cert-infosys-python',
   'Python for Data Science, Association Analysis & DSA (Part 1)',
   'Infosys Springboard',
   'Dec 2024 – Jan 2025',
   'Three verified course-completion certificates: Python for Data Science (22 Dec 2024), Association Analysis using Python (22 Dec 2024), and Data Structures & Algorithms using Python Part 1 (3 Jan 2025).',
   '', NULL, NULL, 1, 6),
  ('cert-infosys-ml',
   'Machine Learning Foundation & Explore ML using Python',
   'Infosys Springboard',
   'Jun 2025 – May 2026',
   'Verified completion certificates for Explore Machine Learning using Python (6 Jun 2025) and Machine Learning Foundation Certification (6 May 2026).',
   '', NULL, NULL, 1, 7),
  ('cert-aws-serverless',
   'AWS Serverless Architecture & AWS Lambda Track (4 Certificates)',
   'Infosys Springboard',
   '26–29 Nov 2025',
   'Hands-on Serverless Architecture with AWS Lambda, Design Serverless Architecture with AWS & Lambda, Serverless Architecture with AWS, and TechA Developing Serverless Application in AWS Certification.',
   '', NULL, NULL, 1, 8),
  ('cert-mathworks-onramp',
   'MATLAB, Machine Learning & Deep Learning Onramps (100%)',
   'MathWorks',
   '1 & 14 Sep 2025',
   'Three MathWorks Onramp completion certificates supported by paired 100% progress reports.',
   '', NULL, NULL, 1, 9),
  ('cert-edunet-fullstack',
   'Full Stack Web Development with AI Tools (Next Gen Employability)',
   'Edunet Foundation / AICTE',
   '2025–2026',
   'Completion certificate for Full Stack Web Development with AI Tools under the Next Gen Employability programme.',
   '', NULL, NULL, 1, 10),
  ('cert-bi-ideathon-misc',
   'Tableau & Power BI, AARAMBH-2024, Techkriti''24, JIRA & AI Passport',
   'DBIT / IIT Kanpur / Infosys / EY & Microsoft',
   '2024–2026',
   'DBIT Tableau & Power BI Dashboards workshop (Sep 2024), DBIT AARAMBH-2024 Ideathon (May 2024), IIT Kanpur Techkriti''24 certificates (Mar 2024), DBIT Interview Masterclass (Sep 2025), Infosys JIRA Admin (Nov 2025), and EY & Microsoft AI Skills Passport.',
   '', NULL, NULL, 1, 11);
