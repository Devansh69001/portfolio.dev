-- Attaches the committed files in public/portfolio/ to the portfolio records.
--
-- Earlier migrations left every file_key / thumbnail_key NULL because the files had only
-- been uploaded to one developer's local R2 bucket, so each clone and deployment showed
-- empty placeholders. Keys starting with /portfolio/ are static assets that ship with the
-- code; any other key is still read from R2, so CMS uploads keep working.

ALTER TABLE profile ADD COLUMN phone TEXT NOT NULL DEFAULT '';
ALTER TABLE certificates ADD COLUMN category TEXT NOT NULL DEFAULT '';

UPDATE profile SET
  professional_title = 'B.E. Artificial Intelligence & Data Science | AI/ML, Data Engineering & Full-Stack Development',
  short_intro = 'AI & Data Science undergraduate at Don Bosco Institute of Technology, Bengaluru. I build working software around data: an ICU monitoring dashboard, a Bitcoin traffic analysis pipeline, document search that cites its sources, and an ERP for field-service businesses.',
  about_heading = 'Engineering Journey',
  about_description = 'I am studying for a B.E. in Artificial Intelligence and Data Science at Don Bosco Institute of Technology, Bengaluru (VTU, 2023–present, CGPA 8.5/10). My first build was a gesture-controlled car for a college ideathon in 2024. Since then I have moved to software: a Django ICU dashboard that won first place at IGNITE AI 2026, a machine-learning pipeline for Smart India Hackathon problem SIH26146, and a team ERP for inventory and field service as my final-year major project. I also presented a paper on AI in executive decision-making at NCEAMBT 2025. I like projects where the output can be checked, so most of my repositories include automated tests and a section on what the system cannot do.',
  my_interests = 'Machine Learning, Data Engineering, Retrieval-Augmented Generation, Backend Systems, Healthcare Software, IoT Prototyping',
  availability_status = 'Open to AI/ML, data and Python roles',
  phone = '+91 8081991533',
  profile_image_key = '/portfolio/profile/devansh-gupta.webp',
  profile_image_crop_json = '{"x":50,"y":12,"zoom":1}',
  my_journey = replace(my_journey, 'Infosys Springboard & Vodafone/VOIS Data Science and ML training', 'Infosys Springboard Data Science and ML training'),
  hero_cta_label = 'Explore Projects',
  updated_at = datetime('now')
WHERE id = 1;

UPDATE portfolio_settings SET
  site_description = 'Portfolio of Devansh Gupta, AI & Data Science undergraduate in Bengaluru: healthcare, data engineering, retrieval and ERP projects, conference research, awards and certificates.',
  nav_labels_json = '{"home":"Home","about":"About","skills":"Skills","projects":"Projects","experience":"Journey","contact":"Contact"}',
  contact_heading = 'Get in touch',
  contact_message = 'I am looking for entry-level roles and collaborations in AI/ML, data engineering, analytics and Python development. Call, email or send a message here.',
  contact_form_labels_json = '{"name":"Your Name","email":"Email Address","message":"Message","submit":"Send Message"}',
  footer_text = '© 2026 Devansh Gupta • B.E. AI & Data Science, DBIT Bengaluru',
  assigned_project_slots = 10,
  assigned_certificate_slots = 26,
  updated_at = datetime('now')
WHERE id = 1;

UPDATE social_links SET label = 'GitHub' WHERE id = 'social-github';
UPDATE social_links SET label = 'LinkedIn' WHERE id = 'social-linkedin';
UPDATE social_links SET label = 'Email' WHERE id = 'social-email';

-- ---------------------------------------------------------------- Projects

UPDATE projects SET
  title = 'CarePulse — ICU Emergency Response Dashboard',
  description = 'A Django dashboard for ICU staff that turns each new reading into an explained alert, tracks who responded, and keeps patient records, shift handovers and audit logs in one place. First place at AI Project Carnival Day, IGNITE AI 2026.',
  technologies_json = '["Python","Django","Django REST Framework","MySQL","JWT","Bootstrap 5","Chart.js"]',
  thumbnail_key = '/portfolio/projects/carepulse-doctor-dashboard.webp',
  display_order = 1, updated_at = datetime('now')
WHERE id = 'project-icu-dashboard';

UPDATE projects SET
  slug = 'trinetra',
  title = 'Trinetra — Bitcoin Transaction Traffic Monitor',
  description = 'An offline pipeline and analyst dashboard for Smart India Hackathon 2026 problem SIH26146. It links Bitcoin transactions to network activity, ranks suspicious entities and shows why each one was flagged.',
  technologies_json = '["Python","DuckDB","XGBoost","scikit-learn","SHAP","HDBSCAN","FastAPI","React","TypeScript","Cytoscape"]',
  thumbnail_key = '/portfolio/projects/trinetra-overview.webp',
  is_featured = 1, display_order = 2, updated_at = datetime('now')
WHERE id = 'project-trinetra-sih';

UPDATE projects SET
  title = 'AI as a Virtual CEO — Research Prototype',
  description = 'A three-layer framework and Python prototype exploring how far executive decisions can be modelled in software. Presented as paper P042 at NCEAMBT 2025.',
  technologies_json = '["Python","Matplotlib","Rule-based Scoring","Simulation"]',
  thumbnail_key = '/portfolio/projects/virtual-ceo-prototype-code.webp',
  github_url = '', is_featured = 0, display_order = 8, updated_at = datetime('now')
WHERE id = 'project-virtual-ceo';

UPDATE projects SET
  title = 'Gesture-Controlled Car',
  description = 'A four-wheel car driven by hand gestures over a wireless link, built by a team with Arduino for the AARAMBH-2024 Ideathon.',
  technologies_json = '["Arduino","Motor Driver","Wireless Control","LCD Module"]',
  thumbnail_key = '/portfolio/projects/gesture-car-prototype.webp',
  github_url = '', display_order = 9, updated_at = datetime('now')
WHERE id = 'project-gesture-car';

UPDATE projects SET
  title = 'Machine Learning Notebooks',
  description = 'Two early notebooks: breast cancer classification with a random forest and used-car price prediction with linear regression.',
  technologies_json = '["Python","Jupyter","Pandas","scikit-learn","Seaborn"]',
  thumbnail_key = '/portfolio/projects/ml-cancer-confusion-matrix.webp',
  display_order = 10, updated_at = datetime('now')
WHERE id = 'project-ml-notebooks';

DELETE FROM project_images WHERE project_id = 'project-concept-suite';
DELETE FROM projects WHERE id = 'project-concept-suite';

INSERT OR REPLACE INTO projects (
  id, slug, title, description, technologies_json, thumbnail_key,
  video_url, live_url, github_url, is_featured, is_published, display_order
) VALUES
  ('project-vertical-erp', 'ai-powered-vertical-erp',
   'Vertical ERP — Inventory & Field Service',
   'An ERP for CCTV installation and maintenance businesses, where stock leaves on a technician''s van, gets installed on site and sometimes comes back faulty. Final-year major project by a team of four.',
   '["TypeScript","NestJS","Fastify","Next.js","Material UI","Prisma","PostgreSQL","Turborepo"]',
   '/portfolio/projects/vertical-erp-operations.webp', '', '',
   'https://github.com/Devansh69001/AI-Powered-ERP-Inventory-Management-System', 1, 1, 3),
  ('project-evidencerag', 'evidencerag',
   'EvidenceRAG — Document Q&A with Citations',
   'Answers questions about your documents, cites the page and quote behind every claim, and declines when the documents do not support an answer.',
   '["Python","FastAPI","Next.js","Qdrant","BM25","Cross-encoder Reranking"]',
   '/portfolio/projects/evidencerag-cited-answer.webp', '', '',
   'https://github.com/Devansh69001/EvidenceRAG', 1, 1, 4),
  ('project-dataforge', 'dataforge',
   'DataForge — E-commerce Data Platform',
   'A batch data platform that takes six raw e-commerce sources through bronze, silver and gold layers, quarantines bad rows and serves the result through an API and dashboard.',
   '["PySpark","PostgreSQL","dbt","Apache Airflow","FastAPI","Streamlit"]',
   '/portfolio/projects/dataforge-dashboard.webp', '', '',
   'https://github.com/Devansh69001/DataForge', 1, 1, 5),
  ('project-flowmesh', 'flowmesh',
   'FlowMesh — Workflow Automation Engine',
   'A visual workflow builder and execution engine for AI and HTTP steps, with retries, timeouts, cancellation and a per-step execution log.',
   '["Next.js","TypeScript","Python","FastAPI"]',
   '/portfolio/projects/flowmesh-dashboard.webp', '', '',
   'https://github.com/Devansh69001/FlowMesh', 0, 1, 6),
  ('project-sqlpilot', 'sqlpilot',
   'SQLPilot — Natural Language to Safe SQL',
   'Turns plain-English questions into read-only SQL, checks the query through several safety layers before it runs, and returns a table, a chart and an explanation.',
   '["Python","FastAPI","sqlglot","PostgreSQL","Next.js","Ollama"]',
   '/portfolio/projects/sqlpilot-ask.webp', '', '',
   'https://github.com/Devansh69001/SQLPilot', 0, 1, 7);

INSERT OR REPLACE INTO project_images (id, project_id, r2_key, caption, display_order) VALUES
  ('pi-care-1', 'project-icu-dashboard', '/portfolio/projects/carepulse-doctor-dashboard.webp', 'Doctor dashboard: abnormal readings and open alerts, each with the rule that raised it (demo patients)', 1),
  ('pi-care-2', 'project-icu-dashboard', '/portfolio/projects/carepulse-critical-alert.webp', 'Nurse view of a critical patient, with high-priority alerts waiting to be acknowledged (demo patient)', 2),
  ('pi-care-3', 'project-icu-dashboard', '/portfolio/projects/carepulse-patient-trend.webp', 'Trend warning: heart rate rising while SpO2 falls across several readings (demo patient)', 3),
  ('pi-care-4', 'project-icu-dashboard', '/portfolio/projects/carepulse-identity-check.webp', 'Document upload flags a lab report that names a different patient ID (fictional report)', 4),
  ('pi-care-5', 'project-icu-dashboard', '/portfolio/projects/carepulse-response-tracker.webp', 'Alert response tracker showing time to acknowledge and time to resolve', 5),
  ('pi-care-6', 'project-icu-dashboard', '/portfolio/projects/carepulse-presentation.webp', 'Presenting the vitals dashboard', 6),
  ('pi-tri-1', 'project-trinetra-sih', '/portfolio/projects/trinetra-overview.webp', 'Overview: traffic over time, risk score distribution and highest-risk entities (synthetic data)', 1),
  ('pi-tri-2', 'project-trinetra-sih', '/portfolio/projects/trinetra-alert-queue.webp', 'Alert queue ranked by risk score, with the typology and indicators behind each alert', 2),
  ('pi-tri-3', 'project-trinetra-sih', '/portfolio/projects/trinetra-link-analysis.webp', 'Link analysis graph around one flagged entity', 3),
  ('pi-tri-4', 'project-trinetra-sih', '/portfolio/projects/trinetra-model-metrics.webp', 'Model metrics page: ranked retrieval and recall by typology on the synthetic benchmark', 4),
  ('pi-erp-1', 'project-vertical-erp', '/portfolio/projects/vertical-erp-operations.webp', 'Operations home: money, sales, inventory and field work, counted from the database (seed data)', 1),
  ('pi-rag-1', 'project-evidencerag', '/portfolio/projects/evidencerag-cited-answer.webp', 'An answer with numbered citations, showing the source page and supporting passage', 1),
  ('pi-rag-2', 'project-evidencerag', '/portfolio/projects/evidencerag-abstention.webp', 'Declining to answer when the documents do not contain enough evidence', 2),
  ('pi-rag-3', 'project-evidencerag', '/portfolio/projects/evidencerag-evaluation.webp', 'Evaluation page: retrieval, answer, citation and abstention metrics on the bundled benchmark', 3),
  ('pi-rag-4', 'project-evidencerag', '/portfolio/projects/evidencerag-dashboard.webp', 'Dashboard with indexed documents and recent questions', 4),
  ('pi-df-1', 'project-dataforge', '/portfolio/projects/dataforge-dashboard.webp', 'Business overview built from the gold layer (synthetic data)', 1),
  ('pi-fm-1', 'project-flowmesh', '/portfolio/projects/flowmesh-dashboard.webp', 'Dashboard with run success rate, latency and recent executions', 1),
  ('pi-sql-1', 'project-sqlpilot', '/portfolio/projects/sqlpilot-ask.webp', 'Ask page with suggested questions for the sample retail database', 1),
  ('pi-ceo-1', 'project-virtual-ceo', '/portfolio/projects/virtual-ceo-prototype-code.webp', 'The VirtualCEO class from the paper', 1),
  ('pi-ceo-2', 'project-virtual-ceo', '/portfolio/projects/virtual-ceo-simulation-output.webp', 'Prototype output for four simulated quarters', 2),
  ('pi-car-1', 'project-gesture-car', '/portfolio/projects/gesture-car-prototype.webp', 'The assembled prototype: Arduino, motor driver, LCD and battery pack on a four-wheel chassis', 1),
  ('pi-ml-1', 'project-ml-notebooks', '/portfolio/projects/ml-cancer-confusion-matrix.webp', 'Breast cancer classifier: confusion matrix on the test split', 1),
  ('pi-ml-2', 'project-ml-notebooks', '/portfolio/projects/ml-car-correlation.webp', 'Used-car data: feature correlation heatmap', 2);

-- ---------------------------------------------------------------- Experience

UPDATE experiences SET
  description = 'Coursework in machine learning, data analytics, databases and cloud. CGPA 8.5/10 (self-reported).',
  display_order = 1
WHERE id = 'exp-dbit-be';

INSERT OR REPLACE INTO experiences (
  id, title, organisation, start_date, end_date, description, supporting_image_key, is_visible, display_order
) VALUES
  ('exp-edunet-sdp',
   'Student Development Program — Full Stack Web Development with AI Tools',
   'Edunet Foundation, AICTE and EY (Next Gen Employability Program)',
   'AY 2025', '2026',
   'Completed the full-stack web development training programme and received the completion certificate. This was a training programme, not employment.',
   '/portfolio/certificates/edunet-full-stack.webp', 1, 2),
  ('exp-applied-builder',
   'Academic and Independent Projects',
   'College teams, hackathons and personal work',
   '2024', 'Present',
   'Ten documented projects across healthcare software, data engineering, retrieval, workflow automation, ERP and hardware.',
   NULL, 1, 3);

-- ---------------------------------------------------------------- Achievements

DELETE FROM achievements WHERE id = 'ach-events-misc';
INSERT OR REPLACE INTO achievements (
  id, title, description, date_label, supporting_image_key, is_visible, display_order
) VALUES
  ('ach-ignite-ai',
   'First Place — AI Project Carnival Day, IGNITE AI 2026',
   'First place at the project exhibition organised by the Department of AI & Data Science, Don Bosco Institute of Technology, for the ICU Emergency Response Dashboard.',
   '13 Mar 2026', '/portfolio/certificates/ignite-ai-2026-first-place.webp', 1, 1),
  ('ach-solveexpo',
   'First Rank — SolveExpo ''26, JNCT Bhopal',
   'First rank and trophy at the problem-solving and startup innovation competition organised by the Department of AI & DS, Jai Narain College of Technology, Bhopal.',
   '30 Mar 2026', '/portfolio/events/solveexpo-2026-trophy.webp', 1, 2),
  ('ach-nceambt',
   'Paper Presenter — NCEAMBT 2025',
   'Presented "Artificial Intelligence as a Virtual CEO: A Conceptual Framework and Prototype" at the national conference held by Sree Siddaganga College of Arts, Science & Commerce, Tumakuru.',
   '26–27 Sep 2025', '/portfolio/certificates/nceambt-2025-presentation.webp', 1, 3),
  ('ach-aarambh',
   'Ideathon Participant — AARAMBH-2024',
   'Took part in the national-level technical symposium at Don Bosco Institute of Technology with a team-built gesture-controlled car.',
   '7–8 May 2024', '/portfolio/projects/gesture-car-prototype.webp', 1, 4);

-- ---------------------------------------------------------------- Certificates

DELETE FROM certificates WHERE id IN
  ('cert-nceambt-paper', 'cert-aws-serverless', 'cert-bi-ideathon-misc');

-- cert-vodafone-ml is hidden (is_visible = 0) until the issuer confirms it. Show it again from
-- /admin/certificates.
INSERT OR REPLACE INTO certificates (
  id, name, issuing_org, issue_date, category, description, credential_url, file_key, file_mime, is_visible, display_order
) VALUES
  ('cert-ignite-award', 'First Place — AI Project Carnival Day', 'Don Bosco Institute of Technology, Bengaluru', '13 Mar 2026', 'Awards & Research',
   'Certificate of Appreciation for securing 1st place, part of IGNITE AI 2026.', '', '/portfolio/certificates/ignite-ai-2026-first-place.webp', 'image/webp', 1, 1),
  ('cert-solveexpo-award', 'First Rank — SolveExpo ''26', 'Jai Narain College of Technology, Bhopal', '30 Mar 2026', 'Awards & Research',
   'Certificate of Achievement for securing 1st rank in a problem-solving and startup innovation competition.', '', '/portfolio/certificates/solveexpo-2026-first-rank.webp', 'image/webp', 1, 2),
  ('cert-nceambt-presentation', 'Paper Presentation — NCEAMBT 2025', 'Sree Siddaganga College of Arts, Science & Commerce, Tumakuru', '26–27 Sep 2025', 'Awards & Research',
   'Certificate of Presentation for "Artificial Intelligence as a Virtual CEO: A Conceptual Framework and Prototype". Conference technically sponsored by AICTE.', '', '/portfolio/certificates/nceambt-2025-presentation.webp', 'image/webp', 1, 3),
  ('cert-infosys-ml-foundation', 'Machine Learning Foundation Certification', 'Infosys Springboard', '6 May 2026', 'AI & Machine Learning',
   'Certificate of Achievement. Scan the QR code on the certificate at the Infosys verification page to confirm it.', 'https://verify.onwingspan.com', '/portfolio/certificates/infosys-ml-foundation.webp', 'image/webp', 1, 4),
  ('cert-edunet-fullstack', 'Full Stack Web Development with AI Tools', 'Edunet Foundation, AICTE and EY', 'AY 2025–26', 'Web & Tools',
   'Completion of the Student Development Program under the Next Gen Employability Program.', 'https://nextgen.edunetworld.com/verify-sdp-certificate/NG26_48006', '/portfolio/certificates/edunet-full-stack.webp', 'image/webp', 1, 5),
  ('cert-aws-techa', 'TechA Developing Serverless Application in AWS', 'Infosys Springboard', '29 Nov 2025', 'Cloud & Serverless',
   'Certificate of Achievement for the serverless certification. Scan the QR code on the certificate to confirm it.', 'https://verify.onwingspan.com', '/portfolio/certificates/aws-techa-certification.webp', 'image/webp', 1, 6),
  ('cert-aws-architecture', 'Serverless Architecture with AWS', 'Infosys Springboard', '28 Nov 2025', 'Cloud & Serverless',
   'Course completion certificate.', 'https://verify.onwingspan.com', '/portfolio/certificates/aws-serverless-architecture.webp', 'image/webp', 1, 7),
  ('cert-aws-design', 'Design Serverless Architecture with AWS and AWS Lambda', 'Infosys Springboard', '26 Nov 2025', 'Cloud & Serverless',
   'Course completion certificate.', 'https://verify.onwingspan.com', '/portfolio/certificates/aws-design-serverless.webp', 'image/webp', 1, 8),
  ('cert-aws-hands-on', 'Hands-on Serverless Architecture with AWS Lambda', 'Infosys Springboard', '26 Nov 2025', 'Cloud & Serverless',
   'Course completion certificate.', 'https://verify.onwingspan.com', '/portfolio/certificates/aws-hands-on-lambda.webp', 'image/webp', 1, 9),
  ('cert-infosys-jira', 'JIRA Administration — Getting Started with JIRA', 'Infosys Springboard', '25 Nov 2025', 'Web & Tools',
   'Course completion certificate.', 'https://verify.onwingspan.com', '/portfolio/certificates/infosys-jira.webp', 'image/webp', 1, 10),
  ('cert-mathworks-dl', 'Deep Learning Onramp', 'MathWorks Training Services', '14 Sep 2025', 'AI & Machine Learning',
   'Completed 100% of the self-paced course on pretrained networks and transfer learning.', '', '/portfolio/certificates/mathworks-deep-learning.webp', 'image/webp', 1, 11),
  ('cert-mathworks-ml', 'Machine Learning Onramp', 'MathWorks Training Services', '14 Sep 2025', 'AI & Machine Learning',
   'Completed 100% of the self-paced course on feature extraction, training and model evaluation.', '', '/portfolio/certificates/mathworks-machine-learning.webp', 'image/webp', 1, 12),
  ('cert-mathworks-matlab', 'MATLAB Onramp', 'MathWorks Training Services', '1 Sep 2025', 'Programming & Data',
   'Completed 100% of the self-paced MATLAB fundamentals course.', '', '/portfolio/certificates/mathworks-matlab.webp', 'image/webp', 1, 13),
  ('cert-infosys-explore-ml', 'Explore Machine Learning using Python', 'Infosys Springboard', '6 Jun 2025', 'AI & Machine Learning',
   'Course completion certificate.', 'https://verify.onwingspan.com', '/portfolio/certificates/infosys-explore-ml.webp', 'image/webp', 1, 14),
  ('cert-vodafone-ml', 'Introduction to Machine Learning', 'Vodafone Idea Foundation, VOIS and Connecting Dreams Foundation', '7 Mar 2025', 'AI & Machine Learning',
   'Certificate of Completion, ID VFLMS25_131247.', '', '/portfolio/certificates/vodafone-intro-ml.webp', 'image/webp', 0, 15),
  ('cert-infosys-dsa-python', 'Data Structures and Algorithms using Python — Part 1', 'Infosys Springboard', '3 Jan 2025', 'Programming & Data',
   'Course completion certificate.', 'https://verify.onwingspan.com', '/portfolio/certificates/infosys-dsa-python.webp', 'image/webp', 1, 16),
  ('cert-infosys-python-ds', 'Python for Data Science', 'Infosys Springboard', '22 Dec 2024', 'Programming & Data',
   'Course completion certificate.', 'https://verify.onwingspan.com', '/portfolio/certificates/infosys-python-data-science.webp', 'image/webp', 1, 17),
  ('cert-infosys-assoc-analysis', 'Association Analysis using Python', 'Infosys Springboard', '22 Dec 2024', 'AI & Machine Learning',
   'Course completion certificate.', 'https://verify.onwingspan.com', '/portfolio/certificates/infosys-association-analysis.webp', 'image/webp', 1, 18),
  ('cert-ey-ai-passport', 'AI Skills Passport', 'EY and Microsoft', 'Date not printed', 'AI & Machine Learning',
   'Completion of the AI Skills Passport course.', '', '/portfolio/certificates/ey-microsoft-ai-passport.webp', 'image/webp', 1, 19),
  ('cert-dbit-dashboards', 'Interactive Dashboards for Storytelling with Tableau and Power BI', 'Don Bosco Institute of Technology, Bengaluru', '13–14 Sep 2024', 'Programming & Data',
   'Two-day workshop by the AI & DS Department.', '', '/portfolio/certificates/dbit-tableau-power-bi.webp', 'image/webp', 1, 20),
  ('cert-loreal-brandstorm', 'L''Oréal Brandstorm 2026', 'L''Oréal', '2026', 'Events & Workshops',
   'Certificate of Recognition for participation in the innovation competition.', '', '/portfolio/certificates/loreal-brandstorm-2026.webp', 'image/webp', 1, 21),
  ('cert-ignite-participation', 'AI Project Carnival Day — Participation', 'Don Bosco Institute of Technology, Bengaluru', '13 Mar 2026', 'Events & Workshops',
   'Certificate of Participation, part of IGNITE AI 2026.', '', '/portfolio/certificates/ignite-ai-2026-participation.webp', 'image/webp', 1, 22),
  ('cert-dbit-interview', 'Masterclass on Interview Success', 'DBIT Alumni Association, Bengaluru', '13 Sep 2025', 'Events & Workshops',
   'Certificate of Participation.', '', '/portfolio/certificates/dbit-interview-masterclass.webp', 'image/webp', 1, 23),
  ('cert-aarambh-ideathon', 'AARAMBH-2024 Ideathon', 'Don Bosco Institute of Technology, Bengaluru', '7–8 May 2024', 'Events & Workshops',
   'Participation in the Ideathon at a national-level technical symposium.', '', '/portfolio/certificates/aarambh-2024-ideathon.webp', 'image/webp', 1, 24),
  ('cert-techkriti-stock', 'Techkriti''24 — Stock Investment', 'Students'' Gymkhana, IIT Kanpur', '14–17 Mar 2024', 'Events & Workshops',
   'Certificate of Project Completion from the annual technical and entrepreneurial festival.', '', '/portfolio/certificates/techkriti-2024-1.webp', 'image/webp', 1, 25),
  ('cert-techkriti-startup', 'Techkriti''24 — Startup Workshop', 'Students'' Gymkhana, IIT Kanpur', '14–17 Mar 2024', 'Events & Workshops',
   'Certificate of Project Completion from the annual technical and entrepreneurial festival.', '', '/portfolio/certificates/techkriti-2024-2.webp', 'image/webp', 1, 26);

-- ---------------------------------------------------------------- Skills

INSERT OR REPLACE INTO skills (
  id, name, category, proficiency_label, proficiency_level, description, icon_type, icon_value, is_visible, display_order
) VALUES
  ('skill-python', 'Python', 'Built with', 'Main language', 0,
   'Used in CarePulse, Trinetra, DataForge, EvidenceRAG, FlowMesh and SQLPilot. Backed by Infosys courses in data science and data structures.', 'sketch', 'code', 1, 1),
  ('skill-ml-ai', 'Machine Learning & AI', 'Built with', 'Project use', 0,
   'XGBoost ranking, clustering and SHAP explanations in Trinetra; classification and regression in the ML notebooks.', 'sketch', 'sparkles', 1, 2),
  ('skill-django-drf', 'Django, FastAPI & REST APIs', 'Built with', 'Project use', 0,
   'Django REST Framework with JWT and role-based access in CarePulse; FastAPI services in Trinetra, DataForge, EvidenceRAG, FlowMesh and SQLPilot.', 'sketch', 'layers', 1, 3),
  ('skill-sql-db', 'SQL, PostgreSQL & MySQL', 'Built with', 'Project use', 0,
   'MySQL behind CarePulse; PostgreSQL in DataForge, SQLPilot and Vertical ERP; DuckDB for analysis in Trinetra.', 'sketch', 'database', 1, 4),
  ('skill-frontend', 'Web Frontend: React, Next.js & Bootstrap', 'Built with', 'Project use', 0,
   'React and TypeScript in Trinetra; Next.js in EvidenceRAG, FlowMesh, SQLPilot and Vertical ERP; Bootstrap and Chart.js in CarePulse.', 'sketch', 'palette', 1, 5),
  ('skill-data-eng-rag', 'Data Engineering: Spark, dbt & Airflow', 'Built with', 'Project use', 0,
   'Layered pipeline with data quality rules, quarantine, dbt models and an Airflow DAG in DataForge.', 'sketch', 'globe', 1, 6),
  ('skill-rag-llm', 'RAG & LLM Applications', 'Built with', 'Project use', 0,
   'Hybrid retrieval, reranking and citation checks in EvidenceRAG; validated text-to-SQL in SQLPilot.', 'sketch', 'sparkles', 1, 7),
  ('skill-iot', 'IoT & Arduino Prototyping', 'Built with', 'Team prototype', 0,
   'Motor control and wireless input for the gesture-controlled car.', 'sketch', 'terminal', 1, 8),
  ('skill-analytics', 'Data Analytics & BI', 'Coursework & Training', 'Workshop', 0,
   'Tableau and Power BI dashboard workshop at DBIT; exploratory analysis in Jupyter.', 'sketch', 'compass', 1, 9),
  ('skill-aws-lambda', 'AWS Serverless & Lambda', 'Coursework & Training', '4 certificates', 0,
   'Four Infosys Springboard serverless courses, November 2025. No production AWS deployment yet.', 'sketch', 'cloud', 1, 10),
  ('skill-matlab-dl', 'MATLAB & Deep Learning', 'Coursework & Training', '3 certificates', 0,
   'MathWorks Onramp courses in MATLAB, machine learning and deep learning.', 'sketch', 'cube', 1, 11),
  ('skill-agile-tools', 'GitHub & JIRA Tools', 'Coursework & Training', 'Certificate and daily use', 0,
   'Version control for every project; Infosys JIRA Administration course.', 'sketch', 'compass', 1, 12),
  ('skill-research', 'Research & Presentation', 'Research & Presentation', 'NCEAMBT 2025', 0,
   'Paper presented at a national conference; first-place project presentations at DBIT and JNCT Bhopal.', 'sketch', 'nib', 1, 13);
