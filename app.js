// ── Supabase config ──────────────────────────────────────────
const SUPABASE_URL     = "https://xyfnqamznmztqltapbzi.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh5Zm5xYW16bm16dHFsdGFwYnppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxNDU5NTIsImV4cCI6MjA5MTcyMTk1Mn0.7tR4RDWJOfOWSiKV2R5tw39ncNFtE8R_tbbHgyz-1LI";

// ── Supabase init ─────────────────────────────────────────────
const _sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ── Fallback / seed data (used when DB is empty) ─────────────
const DEFAULT_DATA = {
  branches: ["CSE", "ECE", "EEE", "MECH", "CIVIL"],
  roles: [
    {
      id: 1, title: "Software Engineer", branch: "CSE", type: "core",
      description: "Builds and maintains software systems.",
      guidance: {
        overview: "Focus on DSA, system design, and LeetCode. Intern at product companies.",
        steps: ["Master data structures and algorithms (arrays, trees, graphs, DP)", "Practice 200+ LeetCode problems across easy/medium/hard", "Learn system design fundamentals (caching, load balancing, databases)", "Build 2–3 full-stack projects and host them on GitHub", "Target SDE internships from 3rd year onwards"],
        skills: ["C++/Java/Python", "Data Structures & Algorithms", "System Design", "Git & GitHub", "SQL / NoSQL"],
        resources: ["LeetCode, Codeforces|https://leetcode.com", "Striver's DSA Sheet|https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2", "Grokking System Design|https://www.designgurus.io/course/grokking-the-system-design-interview", "CS50 (Harvard, free)|https://cs50.harvard.edu", "NPTEL Programming courses|https://nptel.ac.in"]
      }
    },
    {
      id: 2, title: "Data Scientist", branch: "CSE", type: "non-core",
      description: "Analyzes data to derive business insights.",
      guidance: {
        overview: "Learn Python, ML, and statistics. Build Kaggle projects.",
        steps: ["Learn Python and core libraries: NumPy, Pandas, Matplotlib", "Study statistics and probability", "Complete Andrew Ng's ML course on Coursera", "Build 3–4 Kaggle projects", "Intern at analytics or data-driven startups"],
        skills: ["Python", "Machine Learning", "Statistics", "SQL", "Tableau / Power BI"],
        resources: ["Kaggle.com|https://kaggle.com", "Andrew Ng ML Course|https://www.coursera.org/learn/machine-learning", "StatQuest (YouTube)|https://www.youtube.com/@statquest", "fast.ai|https://fast.ai"]
      }
    },
    {
      id: 3, title: "VLSI Engineer", branch: "ECE", type: "core",
      description: "Designs integrated circuits and chips.",
      guidance: {
        overview: "Master Verilog/VHDL and digital design. Aim for semiconductor firms.",
        steps: ["Build strong fundamentals in digital electronics", "Learn Verilog and VHDL with FPGA projects", "Study CMOS design and semiconductor physics", "Complete a VLSI certification (NPTEL or Cadence)", "Target internships at Intel, Qualcomm, TI, or ISRO"],
        skills: ["Verilog / VHDL", "Digital Design", "FPGA", "Cadence / Synopsys tools", "CMOS Circuit Design"],
        resources: ["NPTEL VLSI Design course|https://nptel.ac.in", "Neso Academy (YouTube)|https://www.youtube.com/@nesoacademy", "Cadence Learning Center|https://www.cadence.com/en_US/home/training.html"]
      }
    },
    {
      id: 4, title: "Power Systems Engineer", branch: "EEE", type: "core",
      description: "Works on electrical power generation and distribution.",
      guidance: {
        overview: "Study power electronics and grid systems. Target PSUs.",
        steps: ["Build strong foundation in circuit theory and electrical machines", "Study power electronics: converters, inverters, rectifiers", "Learn MATLAB/Simulink for power system simulations", "Prepare seriously for GATE EE", "Target NTPC, PGCIL, BHEL, and state electricity boards"],
        skills: ["Power Electronics", "MATLAB / Simulink", "Electrical Machines", "Grid Systems"],
        resources: ["GATE EE previous papers|https://gate.iitk.ac.in", "NPTEL Power Electronics|https://nptel.ac.in", "MATLAB Onramp (free)|https://matlabacademy.mathworks.com"]
      }
    },
    {
      id: 5, title: "Structural Engineer", branch: "CIVIL", type: "core",
      description: "Designs and analyzes load-bearing structures.",
      guidance: {
        overview: "Master structural analysis and design codes. Target PSUs and consultancies.",
        steps: ["Build strong foundation in structural mechanics and materials", "Learn AutoCAD and STAAD.Pro", "Study IS codes for RCC and steel design", "Prepare for GATE CE", "Target CPWD, NHAI, or private consultancies"],
        skills: ["Structural Analysis", "AutoCAD", "STAAD.Pro", "IS Codes", "RCC Design"],
        resources: ["NPTEL Structural Analysis|https://nptel.ac.in", "GATE CE papers|https://gate.iitk.ac.in"]
      }
    },
    {
      id: 6, title: "Mechanical Design Engineer", branch: "MECH", type: "core",
      description: "Designs mechanical components and systems.",
      guidance: {
        overview: "Master CAD tools and manufacturing processes. Target core manufacturing firms.",
        steps: ["Learn SolidWorks or CATIA for 3D modelling", "Study manufacturing processes and GD&T", "Complete internship at a manufacturing company", "Prepare for GATE ME", "Target L&T, BHEL, or automotive OEMs"],
        skills: ["SolidWorks / CATIA", "GD&T", "Manufacturing Processes", "FEA basics"],
        resources: ["NPTEL Manufacturing|https://nptel.ac.in", "GrabCAD|https://grabcad.com"]
      }
    },
  ],
  beyond: [
    { id: 1, branch: "CSE", category: "startup", title: "SaaS / Product Startup", description: "Build a software product that solves a real problem and sell it as a subscription.", howto: "Start with a pain point you've personally faced. Validate with 10 users before writing a single line of code.", skills: ["Full-stack development", "Product thinking", "User research"], resources: ["Y Combinator Startup School|https://www.startupschool.org", "Paul Graham Essays|https://paulgraham.com/articles.html"] },
    { id: 2, branch: "CSE", category: "national", title: "Smart India Hackathon (SIH)", description: "India's largest hackathon — solve real government and industry problem statements.", howto: "Form a team of 6, register on the SIH portal when it opens (usually Jan–Feb).", skills: ["Full-stack dev", "Rapid prototyping", "Teamwork"], resources: ["SIH Official|https://www.sih.gov.in"] },
    { id: 3, branch: "CSE", category: "international", title: "Google Summer of Code (GSoC)", description: "A global program where students contribute to open source projects and get paid by Google.", howto: "Start contributing to open source from 2nd year. GSoC applications open in January.", skills: ["Open source contribution", "Git", "Proposal writing"], resources: ["GSoC official|https://summerofcode.withgoogle.com"] },
    { id: 4, branch: "All", category: "college", title: "Student Council Member", description: "Represent your batch in college governance and coordinate events.", howto: "Build rapport with peers, participate in college events, and stand for elections in 2nd or 3rd year.", skills: ["Leadership", "Communication", "Event management"], resources: [] },
    { id: 5, branch: "CSE", category: "gate", title: "GATE CS — M.Tech / PSU", description: "GATE CS opens doors to M.Tech at IITs/NITs and PSU jobs at BSNL, ECIL, and BEL.", howto: "Start GATE prep from 3rd year. Focus on DSA, OS, DBMS, CN, and Theory of Computation.", skills: ["Algorithms", "Operating Systems", "DBMS", "Computer Networks"], resources: ["GATE Overflow|https://gateoverflow.in", "NPTEL CS courses|https://nptel.ac.in"] },
    { id: 6, branch: "ECE", category: "gate", title: "GATE EC — M.Tech / PSU", description: "GATE EC opens doors to M.Tech at IITs/NITs and PSU jobs at BSNL, DRDO, and ISRO.", howto: "Start GATE prep from 3rd year. Focus on Signals, Networks, Electronics, and Communication.", skills: ["Signals & Systems", "Analog Electronics", "Communication Systems"], resources: ["GATE EC papers|https://gate.iitk.ac.in", "NPTEL ECE courses|https://nptel.ac.in"] },
    { id: 7, branch: "EEE", category: "gate", title: "GATE EE — M.Tech / PSU", description: "GATE EE opens doors to NTPC, PGCIL, BHEL, and M.Tech at IITs.", howto: "Focus on Power Systems, Machines, Power Electronics, and Control Systems.", skills: ["Power Systems", "Control Systems", "Electrical Machines"], resources: ["GATE EE papers|https://gate.iitk.ac.in"] },
    { id: 8, branch: "MECH", category: "national", title: "SAE India Competitions", description: "Design and build vehicles for national-level SAE competitions like BAJA and Supra.", howto: "Join your college SAE team in 1st or 2nd year. Contribute to design, fabrication, or testing.", skills: ["Vehicle dynamics", "CAD", "Fabrication", "Teamwork"], resources: ["SAE India|https://www.saeindia.org"] },
    { id: 9, branch: "CIVIL", category: "national", title: "ASCE Student Chapter Competitions", description: "Participate in civil engineering design competitions organised by ASCE.", howto: "Form a team, register with ASCE student chapter, and compete in concrete canoe or steel bridge events.", skills: ["Structural design", "Teamwork", "Presentation"], resources: ["ASCE Student|https://www.asce.org/communities/students"] },
    { id: 10, branch: "All", category: "international", title: "IEEE Xtreme Programming Contest", description: "A global 24-hour programming competition for IEEE student members.", howto: "Register as an IEEE student member, form a team of 3, and compete in October.", skills: ["Competitive programming", "Algorithms", "Teamwork"], resources: ["IEEE Xtreme|https://ieeextreme.org"] },
  ],
  guidance: [
    { id: 1, branch: "CSE", icon: "target", title: "Year 1 — Explore", points: ["Learn C/C++ and basic data structures", "Start competitive programming", "Build a GitHub profile early", "Join the coding club"], roleId: null },
    { id: 2, branch: "CSE", icon: "tools", title: "Year 2 — Specialize", points: ["Pick web dev, ML, or systems as your focus", "Complete a NPTEL/Coursera certification", "Do a summer internship or open source contribution", "Start LeetCode for placement prep"], roleId: null },
    { id: 3, branch: "CSE", icon: "rocket", title: "Year 3 — Intern & Build", points: ["Target SDE internships at product companies", "Build 2-3 full-stack or ML projects", "Prepare for system design interviews"], roleId: null },
    { id: 4, branch: "CSE", icon: "trophy", title: "Year 4 — Place Out", points: ["Actively participate in campus placements", "Apply off-campus via LinkedIn and referrals", "Practice mock interviews on Pramp or Interviewing.io"], roleId: null },
    { id: 5, branch: "All", icon: "idea", title: "Core vs Non-Core", points: ["Core roles align directly with your branch curriculum", "Non-core roles (IT, consulting, finance) are open to all", "Both are equally valid — choose based on interest"], roleId: null },
    { id: 6, branch: "ECE", icon: "target", title: "Year 1 — Foundations", points: ["Learn C and basic electronics", "Understand circuit theory and Ohm's law", "Join the robotics or electronics club"], roleId: null },
    { id: 7, branch: "ECE", icon: "tools", title: "Year 2 — Specialize", points: ["Pick VLSI, embedded, or communication as your focus", "Complete NPTEL courses on digital design", "Build small embedded projects with Arduino/Raspberry Pi"], roleId: null },
    { id: 8, branch: "EEE", icon: "target", title: "Year 1 — Foundations", points: ["Master circuit theory and electrical machines basics", "Learn MATLAB basics", "Join the IEEE student chapter"], roleId: null },
    { id: 9, branch: "MECH", icon: "target", title: "Year 1 — Foundations", points: ["Learn engineering drawing and CAD basics", "Understand manufacturing processes", "Join the SAE student chapter"], roleId: null },
    { id: 10, branch: "CIVIL", icon: "target", title: "Year 1 — Foundations", points: ["Master engineering mechanics and surveying", "Learn AutoCAD basics", "Visit construction sites for practical exposure"], roleId: null },
    { id: 11, branch: "CSE", icon: "fire", title: "SDE Roadmap", points: ["Master DSA — arrays, trees, graphs, DP", "Practice 200+ LeetCode problems", "Build 2 full-stack projects", "Target product company internships"], roleId: 1 },
    { id: 12, branch: "CSE", icon: "chart", title: "Data Science Roadmap", points: ["Learn Python, NumPy, Pandas", "Complete Andrew Ng ML course", "Build 3 Kaggle projects", "Intern at analytics startups"], roleId: 2 },
    { id: 13, branch: "ECE", icon: "lab", title: "VLSI Roadmap", points: ["Learn Verilog/VHDL", "Build FPGA projects", "Complete NPTEL VLSI course", "Target semiconductor internships"], roleId: 3 },
    { id: 14, branch: "EEE", icon: "power", title: "Power Systems Roadmap", points: ["Study power electronics deeply", "Learn MATLAB/Simulink", "Prepare for GATE EE", "Target NTPC/PGCIL internships"], roleId: 4 },
    { id: 15, branch: "CIVIL", icon: "build", title: "Structural Engineering Roadmap", points: ["Learn AutoCAD and STAAD.Pro", "Study IS codes for RCC design", "Prepare for GATE CE", "Target CPWD/NHAI internships"], roleId: 5 },
  ],
};

// ── Data Layer (Supabase) ────────────────────────────────────
async function getData() {
  try {
    const [branchRes, rolesRes, beyondRes, guidanceRes] = await Promise.all([
      _sb.from("branches").select("name").order("name"),
      _sb.from("roles").select("*").order("id"),
      _sb.from("beyond").select("*").order("id"),
      _sb.from("guidance").select("*").order("id"),
    ]);

    const branches = (branchRes.data || []).map(d => d.name);
    if (!branches.length) {
      console.warn("Supabase empty — falling back to defaults");
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }

    const roles = (rolesRes.data || []).map(r => ({
      ...r,
      guidance: {
        overview:  r.guidance_overview  || "",
        steps:     r.guidance_steps     || [],
        skills:    r.guidance_skills    || [],
        resources: r.guidance_resources || [],
      },
    }));

    const beyond   = (beyondRes.data || []);
    const guidance = (guidanceRes.data || []).map(g => ({ ...g, roleId: g.role_id || null }));

    return { branches, roles, beyond, guidance };
  } catch (err) {
    console.warn("Supabase fetch error — falling back to defaults", err);
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }
}

// ── Resource parser ──────────────────────────────────────────
function parseResource(str) {
  const parts = str.split("|");
  if (parts.length >= 2) {
    const label = parts[0].trim();
    const url   = parts[1].trim();
    return `<a href="${url}" target="_blank" rel="noopener" class="resource-link">${label} ↗</a>`;
  }
  return str.trim();
}

// ── Theme ────────────────────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem("pp_theme");
  if (saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    document.body.classList.add("dark");
  }
}

function toggleTheme() {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("pp_theme", isDark ? "dark" : "light");
  
  const btn = document.getElementById("theme-toggle");
  if (btn) {
    btn.innerHTML = isDark ? '<i class="fa fa-sun"></i>' : '<i class="fa fa-moon"></i>';
    btn.classList.add("spinning");
    setTimeout(() => btn.classList.remove("spinning"), 400);
  }
  
  // Update dropdown label if exists
  const lbl = document.getElementById("udm-theme-label");
  if (lbl) lbl.textContent = isDark ? "Light Mode" : "Dark Mode";
}

// ── Auth (Supabase) ───────────────────────────────────────────
async function adminLogin(email, password) {
  const { data, error } = await _sb.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error("Login failed.");
  return true;
}

async function adminLogout() {
  await _sb.auth.signOut();
}

async function isLoggedIn() {
  const { data } = await _sb.auth.getSession();
  return !!data.session;
}

// ── Branch session ───────────────────────────────────────────
function setActiveBranch(b) {
  if (b) sessionStorage.setItem("pp_branch", b);
  else sessionStorage.removeItem("pp_branch");
}

async function getActiveBranchAsync() {
  const p = new URLSearchParams(location.search).get("branch");
  if (p) { setActiveBranch(p); return p; }
  const stored = sessionStorage.getItem("pp_branch");
  if (stored) return stored;
  const student = await getStudentSession();
  if (student?.branch) { setActiveBranch(student.branch); return student.branch; }
  return null;
}

function getActiveBranch() {
  const p = new URLSearchParams(location.search).get("branch");
  if (p) { setActiveBranch(p); return p; }
  return sessionStorage.getItem("pp_branch") || null;
}

function branchHref(path) {
  const b = getActiveBranch();
  return b ? `${path}?branch=${b}` : path;
}

function applyBranchToNav() {
  const b = getActiveBranch();
  if (!b) return;
  document.querySelectorAll("[data-branch-link]").forEach(el => {
    const base = el.dataset.branchLink;
    el.href = `${base}?branch=${b}`;
  });
}

// ── Student Auth (Supabase) ──────────────────────────────────
async function studentRegister(name, branch, email, password) {
  const { data, error } = await _sb.auth.signUp({ email, password });
  if (error) throw new Error(error.message);
  const user = data.user;
  const { error: dbErr } = await _sb.from("students").insert({
    id: user.id, name, branch, email,
    created_at: new Date().toISOString()
  });
  if (dbErr) throw new Error(dbErr.message);
  return user;
}

async function studentLogin(email, password) {
  const { data, error } = await _sb.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return data.user;
}

async function studentLogout() {
  await _sb.auth.signOut();
  sessionStorage.removeItem("pp_student");
}

async function getStudentSession() {
  const cached = sessionStorage.getItem("pp_student");
  if (cached) return JSON.parse(cached);
  
  const { data: sessionData } = await _sb.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return null;
  const { data } = await _sb.from("students").select("*").eq("id", user.id).single();
  if (data) {
    sessionStorage.setItem("pp_student", JSON.stringify(data));
    if (data.branch && !sessionStorage.getItem("pp_branch")) {
      setActiveBranch(data.branch);
    }
    return data;
  }
  return null;
}

// ── Role Interest (Supabase) ─────────────────────────────────
async function saveRoleInterest(roleId, roleName, branch, committed) {
  const student = await getStudentSession();
  if (!student) return false;
  try {
    const { error } = await _sb.from("role_interest").upsert({
      student_id: student.id,
      role_id: roleId,
      role_name: roleName,
      branch,
      committed,
      recorded_at: new Date().toISOString()
    }, { onConflict: "student_id,role_id" });
    if (error) throw new Error(error.message);
    return true;
  } catch (e) {
    console.warn("Failed to save role interest:", e.message);
    return false;
  }
}

// ── Guide Auth (Supabase) ────────────────────────────────────
async function guideRegister(name, email, password, branch, roleNames, bio) {
  const { data, error } = await _sb.auth.signUp({ email, password });
  if (error) throw new Error(error.message);
  const user = data.user;
  const names = Array.isArray(roleNames) ? roleNames : [roleNames];
  const { error: dbErr } = await _sb.from("guides").insert({
    id: user.id, name, email, branch,
    role_names: names, bio: bio || null, status: "pending",
    created_at: new Date().toISOString()
  });
  if (dbErr) throw new Error(dbErr.message);
  return user;
}

async function guideLogin(email, password) {
  const { data, error } = await _sb.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  const { data: profile } = await _sb.from("guides").select("*").eq("id", data.user.id).single();
  if (!profile) throw new Error("Guide profile not found.");
  if (profile.status === "pending")  throw new Error("Your guide registration is pending admin approval.");
  if (profile.status === "rejected") throw new Error("Your guide registration was not approved.");
  sessionStorage.setItem("pp_guide", JSON.stringify(profile));
  return profile;
}

async function getGuideSession() {
  const cached = sessionStorage.getItem("pp_guide");
  if (cached) return JSON.parse(cached);
  
  const { data: sessionData } = await _sb.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return null;
  const { data: profile } = await _sb.from("guides").select("*").eq("id", user.id).single();
  if (profile && profile.status === "approved") {
    sessionStorage.setItem("pp_guide", JSON.stringify(profile));
    return profile;
  }
  return null;
}

async function guideLogout() {
  await _sb.auth.signOut();
  sessionStorage.removeItem("pp_guide");
}
