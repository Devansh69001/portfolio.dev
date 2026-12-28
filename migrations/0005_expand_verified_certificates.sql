-- Split grouped Infosys Springboard and MathWorks training records into individual
-- verified certificates backed by uploaded certificates and 100% Progress Reports,
-- while preserving existing R2 PDF links on NCEAMBT records.

DELETE FROM certificates
WHERE id IN ('cert-infosys-python', 'cert-infosys-ml', 'cert-mathworks-onramp');

INSERT OR REPLACE INTO certificates (
  id, name, issuing_org, issue_date, description, credential_url, file_key, file_mime, is_visible, display_order
) VALUES
  ('cert-infosys-ml-foundation',
   'Machine Learning Foundation Certification',
   'Infosys Springboard (Infosys Limited)',
   '6 May 2026',
   'Certificate of Achievement awarded to Devansh Gupta for completing Machine Learning Foundation Certification. Signatory: Satheesha B. Nanjappa (SVP & Head, ETA, Infosys Limited).',
   'https://verify.onwingspan.com', NULL, NULL, 1, 6),
  ('cert-infosys-explore-ml',
   'Explore Machine Learning using Python',
   'Infosys Springboard (Infosys Limited)',
   '6 June 2025',
   'Course Completion Certificate awarded to Devansh Gupta for completing Explore Machine Learning using Python. Signatory: Thirumala Arohi (EVP & Global Head, ETA, Infosys Limited).',
   'https://verify.onwingspan.com', NULL, NULL, 1, 7),
  ('cert-infosys-jira',
   'JIRA Administration - Getting Started with JIRA',
   'Infosys Springboard (Infosys Limited)',
   '25 Nov 2025',
   'Course Completion Certificate completed on 25 Nov 2025 (issued 26 Nov 2025) covering project tracking and JIRA administration workflows. Signatory: Satheesha B. Nanjappa.',
   'https://verify.onwingspan.com', NULL, NULL, 1, 8),
  ('cert-infosys-dsa-python',
   'Data Structures and Algorithms using Python - Part 1',
   'Infosys Springboard (Infosys Limited)',
   '3 Jan 2025',
   'Course Completion Certificate awarded to Devansh Gupta for Data Structures and Algorithms using Python - Part 1. Signatory: Thirumala Arohi.',
   'https://verify.onwingspan.com', NULL, NULL, 1, 9),
  ('cert-infosys-python-ds',
   'Python for Data Science',
   'Infosys Springboard (Infosys Limited)',
   '22 Dec 2024',
   'Course Completion Certificate awarded to Devansh Gupta for Python for Data Science. Signatory: Thirumala Arohi.',
   'https://verify.onwingspan.com', NULL, NULL, 1, 10),
  ('cert-infosys-assoc-analysis',
   'Association Analysis using Python',
   'Infosys Springboard (Infosys Limited)',
   '22 Dec 2024',
   'Course Completion Certificate awarded to Devansh Gupta for Association Analysis using Python. Signatory: Thirumala Arohi.',
   'https://verify.onwingspan.com', NULL, NULL, 1, 11),
  ('cert-mathworks-dl',
   'Deep Learning Onramp (100% Completion)',
   'MathWorks | Training Services',
   '14 Sep 2025',
   'Completed 100% of self-paced training (verified across all 6 Progress Report chapters: Introduction, Pretrained Networks, Manage Image Data Collections, Prepare Inputs for Transfer Learning, Perform Transfer Learning, Conclusion; v1).',
   '', NULL, NULL, 1, 12),
  ('cert-mathworks-ml',
   'Machine Learning Onramp (100% Completion)',
   'MathWorks | Training Services',
   '14 Sep 2025',
   'Completed 100% of self-paced training (verified across all 8 Progress Report chapters: ML Overview, Import Data, Extract Features, Partition Data for Validation, Train Models, Evaluate Performance, Improve Performance, Conclusion; v1).',
   '', NULL, NULL, 1, 13),
  ('cert-mathworks-matlab',
   'MATLAB Onramp (100% Completion)',
   'MathWorks | Training Services',
   '1 Sep 2025',
   'Completed 100% of self-paced training (verified across all 14 Progress Report chapters: Commands, Desktop/Editor, Vectors & Matrices, Array Indexing, Array Calculations, Functions, Plots, Data Import, Logical Arrays, Programming, Final Project; v1).',
   '', NULL, NULL, 1, 14);

UPDATE certificates SET display_order = 15 WHERE id = 'cert-aws-serverless';
UPDATE certificates SET display_order = 16 WHERE id = 'cert-edunet-fullstack';
UPDATE certificates SET
  display_order = 17,
  name = 'Tableau & Power BI, AARAMBH-2024, Techkriti''24 & AI Passport',
  description = 'DBIT Interactive Dashboards with Tableau & Power BI workshop (Sep 2024), DBIT AARAMBH-2024 Ideathon (May 2024), IIT Kanpur Techkriti''24 project completions (Mar 2024), DBIT Interview Masterclass (Sep 2025), and EY & Microsoft AI Skills Passport.'
WHERE id = 'cert-bi-ideathon-misc';

-- Enrich technical skills descriptions with verified topics and chapter completions
UPDATE skills SET
  description = 'Evidenced by the modular Virtual CEO simulation prototype (NCEAMBT 2025), Machine-Learning Jupyter notebooks (Cancer & Car datasets), and Infosys Springboard certifications in Python for Data Science, Association Analysis using Python, and DSA using Python - Part 1.'
WHERE id = 'skill-python';

UPDATE skills SET
  description = 'Evidenced by NCEAMBT 2025 Virtual CEO research & prototype, ML GitHub notebooks (lrmodel.sav), Vodafone/VOIS Intro to ML (ID: VFLMS25_131247), Infosys Explore ML using Python & ML Foundation Certifications, plus MathWorks 100% Transfer Learning & Model Validation Onramps.'
WHERE id = 'skill-ml-ai';

UPDATE skills SET
  description = 'Completed MATLAB Onramp (14 chapters: matrices, logical arrays, plotting, programming), Machine Learning Onramp (8 chapters: feature extraction, validation split, tuning), and Deep Learning Onramp (6 chapters: pretrained networks & transfer learning) — all 100% verified by Progress Reports.'
WHERE id = 'skill-matlab-dl';

UPDATE skills SET
  description = 'Evidenced by Infosys Springboard certification in JIRA Administration - Getting Started with JIRA (Nov 2025), public version-controlled GitHub repositories (@Devansh69001), and OpenAPI/Swagger documentation.'
WHERE id = 'skill-agile-tools';

UPDATE portfolio_settings SET
  assigned_certificate_slots = 17,
  updated_at = datetime('now')
WHERE id = 1;
