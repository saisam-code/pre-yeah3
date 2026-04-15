-- ============================================================
-- Pre-Yeah — Supabase Schema
-- Safe to run multiple times (idempotent)
-- ============================================================

-- ── Tables ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS branches (
  name text PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS roles (
  id                 bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title              text NOT NULL,
  branch             text NOT NULL REFERENCES branches(name) ON DELETE CASCADE,
  type               text NOT NULL CHECK (type IN ('core', 'non-core')),
  description        text,
  guidance_overview  text,
  guidance_steps     text[] DEFAULT '{}',
  guidance_skills    text[] DEFAULT '{}',
  guidance_resources text[] DEFAULT '{}',
  created_at         timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS beyond (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title       text NOT NULL,
  branch      text NOT NULL,
  category    text NOT NULL DEFAULT 'college'
                CHECK (category IN ('college','startup','gate','national','international')),
  description text,
  howto       text,
  skills      text[] DEFAULT '{}',
  resources   text[] DEFAULT '{}',
  created_at  timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS guidance (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title      text NOT NULL,
  branch     text NOT NULL,
  icon       text DEFAULT '*',
  points     text[] DEFAULT '{}',
  role_id    bigint REFERENCES roles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS students (
  id         uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name       text NOT NULL,
  branch     text NOT NULL,
  email      text NOT NULL CHECK (email LIKE '%@gmail.com' OR email LIKE '%@nbkrist.org'),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS role_interest (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_id  uuid   NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  role_id     bigint NOT NULL REFERENCES roles(id)    ON DELETE CASCADE,
  role_name   text,
  branch      text,
  committed   boolean DEFAULT false,
  recorded_at timestamptz DEFAULT now(),
  UNIQUE (student_id, role_id)
);

CREATE TABLE IF NOT EXISTS guides (
  id         uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name       text NOT NULL,
  email      text NOT NULL CHECK (email LIKE '%@nbkrist.org'),
  branch     text NOT NULL,
  role_names text[] DEFAULT '{}',
  bio        text,
  status     text NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS role_requests (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  role_name  text NOT NULL,
  branch     text NOT NULL,
  summary    text,
  student_id uuid,
  email      text,
  status     text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- ── Row Level Security ────────────────────────────────────────

ALTER TABLE branches      ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE beyond        ENABLE ROW LEVEL SECURITY;
ALTER TABLE guidance      ENABLE ROW LEVEL SECURITY;
ALTER TABLE students      ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_interest ENABLE ROW LEVEL SECURITY;
ALTER TABLE guides        ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_requests ENABLE ROW LEVEL SECURITY;

-- ── Drop existing policies (clean slate) ─────────────────────

DROP POLICY IF EXISTS "branches_public_read"       ON branches;
DROP POLICY IF EXISTS "branches_auth_write"        ON branches;
DROP POLICY IF EXISTS "roles_public_read"          ON roles;
DROP POLICY IF EXISTS "roles_auth_write"           ON roles;
DROP POLICY IF EXISTS "beyond_public_read"         ON beyond;
DROP POLICY IF EXISTS "beyond_auth_write"          ON beyond;
DROP POLICY IF EXISTS "guidance_public_read"       ON guidance;
DROP POLICY IF EXISTS "guidance_auth_write"        ON guidance;
DROP POLICY IF EXISTS "students_own_read"          ON students;
DROP POLICY IF EXISTS "students_own_insert"        ON students;
DROP POLICY IF EXISTS "students_auth_read_all"     ON students;
DROP POLICY IF EXISTS "role_interest_own_all"      ON role_interest;
DROP POLICY IF EXISTS "role_interest_auth_read"    ON role_interest;
DROP POLICY IF EXISTS "guides_own_insert"          ON guides;
DROP POLICY IF EXISTS "guides_own_read"            ON guides;
DROP POLICY IF EXISTS "guides_auth_all"            ON guides;
DROP POLICY IF EXISTS "role_requests_auth_create"  ON role_requests;
DROP POLICY IF EXISTS "role_requests_auth_manage"  ON role_requests;

-- ── Policies ─────────────────────────────────────────────────

CREATE POLICY "branches_public_read"  ON branches  FOR SELECT USING (true);
CREATE POLICY "branches_auth_write"   ON branches  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "roles_public_read"     ON roles     FOR SELECT USING (true);
CREATE POLICY "roles_auth_write"      ON roles     FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "beyond_public_read"    ON beyond    FOR SELECT USING (true);
CREATE POLICY "beyond_auth_write"     ON beyond    FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "guidance_public_read"  ON guidance  FOR SELECT USING (true);
CREATE POLICY "guidance_auth_write"   ON guidance  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "students_own_read"     ON students  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "students_own_insert"   ON students  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "students_auth_read_all" ON students FOR SELECT TO authenticated USING (true);

CREATE POLICY "role_interest_own_all" ON role_interest FOR ALL
  USING (auth.uid() = student_id) WITH CHECK (auth.uid() = student_id);
CREATE POLICY "role_interest_auth_read" ON role_interest FOR SELECT TO authenticated USING (true);

CREATE POLICY "guides_own_insert"     ON guides    FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "guides_own_read"       ON guides    FOR SELECT USING (auth.uid() = id);
CREATE POLICY "guides_auth_all"       ON guides    FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "role_requests_auth_create" ON role_requests FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "role_requests_auth_manage" ON role_requests FOR ALL  TO authenticated USING (true) WITH CHECK (true);

-- ── Seed Data ─────────────────────────────────────────────────

INSERT INTO branches (name) VALUES
  ('CSE'), ('ECE'), ('EEE'), ('MECH'), ('CIVIL')
ON CONFLICT DO NOTHING;

INSERT INTO roles (title, branch, type, description, guidance_overview, guidance_steps, guidance_skills, guidance_resources) VALUES
(
  'Software Engineer', 'CSE', 'core',
  'Builds and maintains software systems.',
  'Focus on DSA, system design, and LeetCode. Intern at product companies.',
  ARRAY['Master data structures and algorithms (arrays, trees, graphs, DP)','Practice 200+ LeetCode problems across easy/medium/hard','Learn system design fundamentals (caching, load balancing, databases)','Build 2–3 full-stack projects and host them on GitHub','Target SDE internships from 3rd year onwards'],
  ARRAY['C++/Java/Python','Data Structures & Algorithms','System Design','Git & GitHub','SQL / NoSQL'],
  ARRAY['LeetCode, Codeforces|https://leetcode.com','Striver''s DSA Sheet|https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2','Grokking System Design|https://www.designgurus.io/course/grokking-the-system-design-interview','CS50 (Harvard, free)|https://cs50.harvard.edu','NPTEL Programming courses|https://nptel.ac.in']
),
(
  'Data Scientist', 'CSE', 'non-core',
  'Analyzes data to derive business insights.',
  'Learn Python, ML, and statistics. Build Kaggle projects.',
  ARRAY['Learn Python and core libraries: NumPy, Pandas, Matplotlib','Study statistics and probability','Complete Andrew Ng''s ML course on Coursera','Build 3–4 Kaggle projects','Intern at analytics or data-driven startups'],
  ARRAY['Python','Machine Learning','Statistics','SQL','Tableau / Power BI'],
  ARRAY['Kaggle.com|https://kaggle.com','Andrew Ng ML Course|https://www.coursera.org/learn/machine-learning','StatQuest (YouTube)|https://www.youtube.com/@statquest','fast.ai|https://fast.ai']
),
(
  'VLSI Engineer', 'ECE', 'core',
  'Designs integrated circuits and chips.',
  'Master Verilog/VHDL and digital design. Aim for semiconductor firms.',
  ARRAY['Build strong fundamentals in digital electronics','Learn Verilog and VHDL with FPGA projects','Study CMOS design and semiconductor physics','Complete a VLSI certification (NPTEL or Cadence)','Target internships at Intel, Qualcomm, TI, or ISRO'],
  ARRAY['Verilog / VHDL','Digital Design','FPGA','Cadence / Synopsys tools','CMOS Circuit Design'],
  ARRAY['NPTEL VLSI Design course|https://nptel.ac.in','Neso Academy (YouTube)|https://www.youtube.com/@nesoacademy','Cadence Learning Center|https://www.cadence.com/en_US/home/training.html']
),
(
  'Power Systems Engineer', 'EEE', 'core',
  'Works on electrical power generation and distribution.',
  'Study power electronics and grid systems. Target PSUs.',
  ARRAY['Build strong foundation in circuit theory and electrical machines','Study power electronics: converters, inverters, rectifiers','Learn MATLAB/Simulink for power system simulations','Prepare seriously for GATE EE','Target NTPC, PGCIL, BHEL, and state electricity boards'],
  ARRAY['Power Electronics','MATLAB / Simulink','Electrical Machines','Grid Systems'],
  ARRAY['GATE EE previous papers|https://gate.iitk.ac.in','NPTEL Power Electronics|https://nptel.ac.in','MATLAB Onramp (free)|https://matlabacademy.mathworks.com']
),
(
  'Structural Engineer', 'CIVIL', 'core',
  'Designs and analyzes load-bearing structures.',
  'Master structural analysis and design codes. Target PSUs and consultancies.',
  ARRAY['Build strong foundation in structural mechanics and materials','Learn AutoCAD and STAAD.Pro','Study IS codes for RCC and steel design','Prepare for GATE CE','Target CPWD, NHAI, or private consultancies'],
  ARRAY['Structural Analysis','AutoCAD','STAAD.Pro','IS Codes','RCC Design'],
  ARRAY['NPTEL Structural Analysis|https://nptel.ac.in','GATE CE papers|https://gate.iitk.ac.in']
),
(
  'Mechanical Design Engineer', 'MECH', 'core',
  'Designs mechanical components and systems.',
  'Master CAD tools and manufacturing processes. Target core manufacturing firms.',
  ARRAY['Learn SolidWorks or CATIA for 3D modelling','Study manufacturing processes and GD&T','Complete internship at a manufacturing company','Prepare for GATE ME','Target L&T, BHEL, or automotive OEMs'],
  ARRAY['SolidWorks / CATIA','GD&T','Manufacturing Processes','FEA basics'],
  ARRAY['NPTEL Manufacturing|https://nptel.ac.in','GrabCAD|https://grabcad.com']
)
ON CONFLICT DO NOTHING;

INSERT INTO beyond (title, branch, category, description, howto, skills, resources) VALUES
(
  'SaaS / Product Startup', 'CSE', 'startup',
  'Build a software product that solves a real problem and sell it as a subscription.',
  'Start with a pain point you''ve personally faced. Validate with 10 users before writing a single line of code.',
  ARRAY['Full-stack development','Product thinking','User research'],
  ARRAY['Y Combinator Startup School|https://www.startupschool.org','Paul Graham Essays|https://paulgraham.com/articles.html']
),
(
  'Smart India Hackathon (SIH)', 'CSE', 'national',
  'India''s largest hackathon — solve real government and industry problem statements.',
  'Form a team of 6, register on the SIH portal when it opens (usually Jan–Feb).',
  ARRAY['Full-stack dev','Rapid prototyping','Teamwork'],
  ARRAY['SIH Official|https://www.sih.gov.in']
),
(
  'Google Summer of Code (GSoC)', 'CSE', 'international',
  'A global program where students contribute to open source projects and get paid by Google.',
  'Start contributing to open source from 2nd year. GSoC applications open in January.',
  ARRAY['Open source contribution','Git','Proposal writing'],
  ARRAY['GSoC official|https://summerofcode.withgoogle.com']
),
(
  'Student Council Member', 'All', 'college',
  'Represent your batch in college governance and coordinate events.',
  'Build rapport with peers, participate in college events, and stand for elections in 2nd or 3rd year.',
  ARRAY['Leadership','Communication','Event management'],
  ARRAY[]::text[]
),
(
  'GATE CS — M.Tech / PSU', 'CSE', 'gate',
  'GATE CS opens doors to M.Tech at IITs/NITs and PSU jobs at BSNL, ECIL, and BEL.',
  'Start GATE prep from 3rd year. Focus on DSA, OS, DBMS, CN, and Theory of Computation.',
  ARRAY['Algorithms','Operating Systems','DBMS','Computer Networks'],
  ARRAY['GATE Overflow|https://gateoverflow.in','NPTEL CS courses|https://nptel.ac.in']
),
(
  'GATE EC — M.Tech / PSU', 'ECE', 'gate',
  'GATE EC opens doors to M.Tech at IITs/NITs and PSU jobs at BSNL, DRDO, and ISRO.',
  'Start GATE prep from 3rd year. Focus on Signals, Networks, Electronics, and Communication.',
  ARRAY['Signals & Systems','Analog Electronics','Communication Systems'],
  ARRAY['GATE EC papers|https://gate.iitk.ac.in','NPTEL ECE courses|https://nptel.ac.in']
),
(
  'GATE EE — M.Tech / PSU', 'EEE', 'gate',
  'GATE EE opens doors to NTPC, PGCIL, BHEL, and M.Tech at IITs.',
  'Focus on Power Systems, Machines, Power Electronics, and Control Systems.',
  ARRAY['Power Systems','Control Systems','Electrical Machines'],
  ARRAY['GATE EE papers|https://gate.iitk.ac.in']
),
(
  'SAE India Competitions', 'MECH', 'national',
  'Design and build vehicles for national-level SAE competitions like BAJA and Supra.',
  'Join your college SAE team in 1st or 2nd year. Contribute to design, fabrication, or testing.',
  ARRAY['Vehicle dynamics','CAD','Fabrication','Teamwork'],
  ARRAY['SAE India|https://www.saeindia.org']
),
(
  'ASCE Student Chapter Competitions', 'CIVIL', 'national',
  'Participate in civil engineering design competitions organised by ASCE.',
  'Form a team, register with ASCE student chapter, and compete in concrete canoe or steel bridge events.',
  ARRAY['Structural design','Teamwork','Presentation'],
  ARRAY['ASCE Student|https://www.asce.org/communities/students']
),
(
  'IEEE Xtreme Programming Contest', 'All', 'international',
  'A global 24-hour programming competition for IEEE student members.',
  'Register as an IEEE student member, form a team of 3, and compete in October.',
  ARRAY['Competitive programming','Algorithms','Teamwork'],
  ARRAY['IEEE Xtreme|https://ieeextreme.org']
)
ON CONFLICT DO NOTHING;

INSERT INTO guidance (title, branch, icon, points, role_id) VALUES
  ('Year 1 — Explore',       'CSE',  'target', ARRAY['Learn C/C++ and basic data structures','Start competitive programming','Build a GitHub profile early','Join the coding club'], NULL),
  ('Year 2 — Specialize',    'CSE',  'tools', ARRAY['Pick web dev, ML, or systems as your focus','Complete a NPTEL/Coursera certification','Do a summer internship or open source contribution','Start LeetCode for placement prep'], NULL),
  ('Year 3 — Intern & Build','CSE',  'rocket', ARRAY['Target SDE internships at product companies','Build 2-3 full-stack or ML projects','Prepare for system design interviews'], NULL),
  ('Year 4 — Place Out',     'CSE',  'trophy', ARRAY['Actively participate in campus placements','Apply off-campus via LinkedIn and referrals','Practice mock interviews on Pramp or Interviewing.io'], NULL),
  ('Core vs Non-Core',       'All',  'idea', ARRAY['Core roles align directly with your branch curriculum','Non-core roles (IT, consulting, finance) are open to all','Both are equally valid — choose based on interest'], NULL),
  ('Year 1 — Foundations',   'ECE',  'target', ARRAY['Learn C and basic electronics','Understand circuit theory and Ohm''s law','Join the robotics or electronics club'], NULL),
  ('Year 2 — Specialize',    'ECE',  'tools', ARRAY['Pick VLSI, embedded, or communication as your focus','Complete NPTEL courses on digital design','Build small embedded projects with Arduino/Raspberry Pi'], NULL),
  ('Year 1 — Foundations',   'EEE',  'target', ARRAY['Master circuit theory and electrical machines basics','Learn MATLAB basics','Join the IEEE student chapter'], NULL),
  ('Year 1 — Foundations',   'MECH', 'target', ARRAY['Learn engineering drawing and CAD basics','Understand manufacturing processes','Join the SAE student chapter'], NULL),
  ('Year 1 — Foundations',   'CIVIL','target', ARRAY['Master engineering mechanics and surveying','Learn AutoCAD basics','Visit construction sites for practical exposure'], NULL)
ON CONFLICT DO NOTHING;

INSERT INTO guidance (title, branch, icon, points, role_id)
SELECT 'SDE Roadmap', 'CSE', 'fire',
  ARRAY['Master DSA — arrays, trees, graphs, DP','Practice 200+ LeetCode problems','Build 2 full-stack projects','Target product company internships'],
  id FROM roles WHERE title = 'Software Engineer' AND branch = 'CSE'
ON CONFLICT DO NOTHING;

INSERT INTO guidance (title, branch, icon, points, role_id)
SELECT 'Data Science Roadmap', 'CSE', 'chart',
  ARRAY['Learn Python, NumPy, Pandas','Complete Andrew Ng ML course','Build 3 Kaggle projects','Intern at analytics startups'],
  id FROM roles WHERE title = 'Data Scientist' AND branch = 'CSE'
ON CONFLICT DO NOTHING;

INSERT INTO guidance (title, branch, icon, points, role_id)
SELECT 'VLSI Roadmap', 'ECE', 'lab',
  ARRAY['Learn Verilog/VHDL','Build FPGA projects','Complete NPTEL VLSI course','Target semiconductor internships'],
  id FROM roles WHERE title = 'VLSI Engineer' AND branch = 'ECE'
ON CONFLICT DO NOTHING;

INSERT INTO guidance (title, branch, icon, points, role_id)
SELECT 'Power Systems Roadmap', 'EEE', 'power',
  ARRAY['Study power electronics deeply','Learn MATLAB/Simulink','Prepare for GATE EE','Target NTPC/PGCIL internships'],
  id FROM roles WHERE title = 'Power Systems Engineer' AND branch = 'EEE'
ON CONFLICT DO NOTHING;

INSERT INTO guidance (title, branch, icon, points, role_id)
SELECT 'Structural Engineering Roadmap', 'CIVIL', 'build',
  ARRAY['Learn AutoCAD and STAAD.Pro','Study IS codes for RCC design','Prepare for GATE CE','Target CPWD/NHAI internships'],
  id FROM roles WHERE title = 'Structural Engineer' AND branch = 'CIVIL'
ON CONFLICT DO NOTHING;
