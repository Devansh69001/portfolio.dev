INSERT OR IGNORE INTO profile (
  id,
  full_name,
  professional_title,
  short_intro,
  about_heading,
  about_description,
  my_journey,
  my_interests,
  location,
  availability_status,
  email,
  profile_image_key,
  profile_image_crop_json,
  resume_file_key,
  resume_file_name,
  hero_cta_label
) VALUES (
  1,
  '[NAME]',
  '[PROFESSIONAL TITLE]',
  '[SHORT INTRODUCTION]',
  '[ABOUT ME HEADING]',
  '[ABOUT ME DESCRIPTION]',
  '[MY JOURNEY]',
  '[MY INTERESTS]',
  '[LOCATION]',
  '[AVAILABILITY STATUS]',
  '[EMAIL ADDRESS]',
  NULL,
  '{"x":50,"y":50,"zoom":1}',
  NULL,
  NULL,
  'Enter My World'
);

INSERT OR IGNORE INTO portfolio_settings (
  id,
  site_title,
  site_description,
  favicon_key,
  hero_eyebrow,
  nav_labels_json,
  section_visibility_json,
  contact_heading,
  contact_message,
  contact_form_labels_json,
  footer_text,
  theme_preset
) VALUES (
  1,
  '[NAME] — Storybook Portfolio',
  '[SHORT INTRODUCTION]',
  NULL,
  'Sketchbook Volume 01',
  '{"home":"[HOME]","about":"[ABOUT]","skills":"[SKILLS]","projects":"[PROJECTS]","experience":"[EXPERIENCE]","contact":"[CONTACT]"}',
  '{"hero":true,"about":true,"skills":true,"projects":true,"experience":true,"certificates":true,"achievements":true,"contact":true}',
  '[CONTACT HEADING]',
  '[SHORT CONTACT MESSAGE]',
  '{"name":"[NAME]","email":"[EMAIL]","message":"[MESSAGE]","submit":"[SUBMIT BUTTON]"}',
  '[FOOTER TEXT]',
  'warm-ivory'
);

INSERT OR IGNORE INTO social_links (id, platform, label, url, is_visible, display_order) VALUES
  ('social-github', 'github', '[GITHUB URL]', '', 1, 1),
  ('social-linkedin', 'linkedin', '[LINKEDIN URL]', '', 1, 2),
  ('social-instagram', 'instagram', '[INSTAGRAM URL]', '', 1, 3),
  ('social-website', 'website', '[PERSONAL WEBSITE URL]', '', 1, 4),
  ('social-other', 'other', '[OTHER SOCIAL LINKS]', '', 1, 5);

INSERT OR IGNORE INTO skills (id, name, category, proficiency_label, proficiency_level, description, icon_type, icon_value, is_visible, display_order) VALUES
  ('skill-01', '[SKILL 01]', '[CATEGORY]', '[PROFICIENCY]', 80, '[SKILL 01 DESCRIPTION]', 'sketch', 'nib', 1, 1),
  ('skill-02', '[SKILL 02]', '[CATEGORY]', '[PROFICIENCY]', 75, '[SKILL 02 DESCRIPTION]', 'sketch', 'code', 1, 2),
  ('skill-03', '[SKILL 03]', '[CATEGORY]', '[PROFICIENCY]', 85, '[SKILL 03 DESCRIPTION]', 'sketch', 'layers', 1, 3),
  ('skill-04', '[SKILL 04]', '[CATEGORY]', '[PROFICIENCY]', 70, '[SKILL 04 DESCRIPTION]', 'sketch', 'compass', 1, 4),
  ('skill-05', '[SKILL 05]', '[CATEGORY]', '[PROFICIENCY]', 78, '[SKILL 05 DESCRIPTION]', 'sketch', 'terminal', 1, 5),
  ('skill-06', '[SKILL 06]', '[CATEGORY]', '[PROFICIENCY]', 72, '[SKILL 06 DESCRIPTION]', 'sketch', 'sparkles', 1, 6),
  ('skill-07', '[SKILL 07]', '[CATEGORY]', '[PROFICIENCY]', 68, '[SKILL 07 DESCRIPTION]', 'sketch', 'cloud', 1, 7),
  ('skill-08', '[SKILL 08]', '[CATEGORY]', '[PROFICIENCY]', 74, '[SKILL 08 DESCRIPTION]', 'sketch', 'cube', 1, 8);

INSERT OR IGNORE INTO projects (id, slug, title, description, technologies_json, thumbnail_key, video_url, live_url, github_url, is_featured, is_published, display_order) VALUES
  ('project-01', 'project-01', '[PROJECT 01 — TITLE]', '[PROJECT 01 — DESCRIPTION]', '["[PROJECT 01 — TECHNOLOGIES]"]', NULL, '', '', '', 1, 1, 1),
  ('project-02', 'project-02', '[PROJECT 02 — TITLE]', '[PROJECT 02 — DESCRIPTION]', '["[PROJECT 02 — TECHNOLOGIES]"]', NULL, '', '', '', 1, 1, 2),
  ('project-03', 'project-03', '[PROJECT 03 — TITLE]', '[PROJECT 03 — DESCRIPTION]', '["[PROJECT 03 — TECHNOLOGIES]"]', NULL, '', '', '', 0, 1, 3),
  ('project-04', 'project-04', '[PROJECT 04 — TITLE]', '[PROJECT 04 — DESCRIPTION]', '["[PROJECT 04 — TECHNOLOGIES]"]', NULL, '', '', '', 0, 1, 4);

INSERT OR IGNORE INTO experiences (id, title, organisation, start_date, end_date, description, supporting_image_key, is_visible, display_order) VALUES
  ('exp-01', '[EXPERIENCE TITLE]', '[ORGANISATION]', '[START DATE]', '[END DATE]', '[DESCRIPTION]', NULL, 1, 1),
  ('exp-02', '[EXPERIENCE 02 — TITLE]', '[ORGANISATION]', '[START DATE]', '[END DATE]', '[DESCRIPTION]', NULL, 1, 2);

INSERT OR IGNORE INTO achievements (id, title, description, date_label, supporting_image_key, is_visible, display_order) VALUES
  ('ach-01', '[ACHIEVEMENT TITLE]', '[ACHIEVEMENT DESCRIPTION]', '[DATE]', NULL, 1, 1),
  ('ach-02', '[ACHIEVEMENT 02 — TITLE]', '[ACHIEVEMENT 02 — DESCRIPTION]', '[DATE]', NULL, 1, 2);

INSERT OR IGNORE INTO certificates (id, name, issuing_org, issue_date, description, credential_url, file_key, file_mime, is_visible, display_order) VALUES
  ('cert-01', '[CERTIFICATE NAME]', '[ISSUING ORGANISATION]', '[ISSUE DATE]', '[CERTIFICATE DESCRIPTION]', '', NULL, NULL, 1, 1),
  ('cert-02', '[CERTIFICATE 02 — NAME]', '[ISSUING ORGANISATION]', '[ISSUE DATE]', '[CERTIFICATE DESCRIPTION]', '', NULL, NULL, 1, 2);
