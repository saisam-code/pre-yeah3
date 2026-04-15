// ── Role Detail Modal ────────────────────────────────────────
// Shows full guidance + roadmap when a role card is tapped.
// Depends on app.js (getData, parseResource) being loaded first.

// ── Interest tracking ────────────────────────────────────────
function _recordInterest(roleId, roleName, branch, committed) {
  // Save to Supabase (no-op if student not logged in)
  saveRoleInterest(roleId, roleName, branch, committed);
}

// ── Commitment prompt then open detail ───────────────────────
async function openRoleDetail(id) {
  const data = await getData();
  const r = data.roles.find(x => x.id === id);
  if (!r) return;

  // Admin and guide skip the commitment prompt entirely
  const guide   = await getGuideSession();
  const student = await getStudentSession();
  const { data: sessionData } = await _sb.auth.getSession();
  const isAdminOrGuide = guide || (!student && !!sessionData.session?.user);

  if (isAdminOrGuide) {
    _openRoleDetailContent(id);
    return;
  }

  const promptEl = document.getElementById("role-commit-prompt");
  if (promptEl) {
    document.getElementById("commit-role-name").textContent = r.title;
    promptEl.dataset.roleId     = id;
    promptEl.dataset.roleName   = r.title;
    promptEl.dataset.roleBranch = r.branch;

    const isCross = student && student.branch && r.branch !== student.branch;
    const crossNote = document.getElementById("commit-cross-note");
    if (crossNote) {
      crossNote.style.display = isCross ? "block" : "none";
      if (isCross) crossNote.textContent = `This is a ${r.branch} role. You can explore it but your interest won't be recorded — only ${student.branch} roles count toward your profile.`;
    }

    promptEl.classList.add("open");
    return;
  }
  _openRoleDetailContent(id);
}

let _pendingRoleId = null;

async function handleCommitChoice(committed) {
  const promptEl = document.getElementById("role-commit-prompt");
  if (!promptEl) return;
  const id         = parseInt(promptEl.dataset.roleId);
  const name       = promptEl.dataset.roleName;
  const roleBranch = promptEl.dataset.roleBranch;
  promptEl.classList.remove("open");

  // Require login only at commitment point
  const student = await getStudentSession();
  if (!student) {
    _pendingRoleId    = id;
    _pendingCommitted = committed;
    if (typeof openLoginModal === "function") openLoginModal();
    return;
  }

  // Block committing to a role outside the student's own branch
  if (student.branch && roleBranch && roleBranch !== student.branch) {
    // Find the card element that was tapped so the toast anchors to it
    const cardEl = document.querySelector(`.role-card[onclick*="openRoleDetail(${id})"]`);
    _showCrossBranchNotice(name, roleBranch, student.branch, cardEl);
    _openRoleDetailContent(id);
    return;
  }

  // Check for repeated enrollment and warn
  const { data: existing } = await _sb.from("role_interest")
    .select("committed")
    .eq("student_id", student.id)
    .eq("role_id", id)
    .single();

  if (existing) {
    const prev = existing.committed ? "Committed" : "Exploring";
    const curr = committed ? "Committed" : "Exploring";
    if (!confirm(`You already marked this role as "${prev}". Update it to "${curr}"?`)) {
      _openRoleDetailContent(id);
      return;
    }
  }

  _recordInterest(id, name, roleBranch, committed);
  _openRoleDetailContent(id);
}

function _showCrossBranchNotice(roleName, roleBranch, studentBranch, anchorEl) {
  showBranchToast(
    `<strong>${roleName}</strong> is a ${roleBranch} role — you can explore it but only <strong>${studentBranch}</strong> roles count toward your profile.`,
    anchorEl || null
  );
}

let _pendingCommitted = false;

// Called by login-modal.js after login — resume pending commitment
async function onStudentLoggedIn() {
  if (_pendingRoleId !== null) {
    const id = _pendingRoleId;
    const committed = _pendingCommitted;
    _pendingRoleId = null;
    _pendingCommitted = false;
    const data = await getData();
    const r = data.roles.find(x => x.id === id);
    if (r) _recordInterest(id, r.title, r.branch, committed);
    _openRoleDetailContent(id);
  }
  if (typeof initPage === "function") initPage();
}

async function _openRoleDetailContent(id) {
  const data = await getData();
  const r = data.roles.find(x => x.id === id);
  if (!r) return;

  const g = (typeof r.guidance === "object" && r.guidance !== null)
    ? r.guidance
    : { overview: r.guidance, steps: [], skills: [], resources: [] };

  const overview = g.overview
    ? `<div class="detail-section">
         <div class="detail-label"><i class="fa fa-lightbulb"></i> Overview</div>
         <p>${g.overview}</p>
       </div>` : "";

  const steps = g.steps?.length
    ? `<div class="detail-section">
         <div class="detail-label"><i class="fa fa-map"></i> How to Get There</div>
         <ul>${g.steps.map(s => `<li>${s}</li>`).join("")}</ul>
       </div>` : "";

  const skills = g.skills?.length
    ? `<div class="detail-section">
         <div class="detail-label"><i class="fa fa-wrench"></i> Key Skills</div>
         <div class="tag-list">${g.skills.map(s => `<span class="detail-tag">${s}</span>`).join("")}</div>
       </div>` : "";

  const resources = g.resources?.length
    ? `<div class="detail-section">
         <div class="detail-label"><i class="fa fa-book"></i> Resources</div>
         <ul>${g.resources.map(s => `<li>${parseResource(s)}</li>`).join("")}</ul>
       </div>` : "";

  const roleRoadmap   = data.guidance.filter(gd => gd.roleId === r.id);
  const branchRoadmap = data.guidance.filter(gd => !gd.roleId && (gd.branch === r.branch || gd.branch === "All"));
  const roadmapItems  = [...roleRoadmap, ...branchRoadmap];

  const roadmapLabel = roleRoadmap.length
    ? `Roadmap for ${r.title}`
    : `${r.branch} Branch Roadmap`;

  const roadmapNote = roleRoadmap.length
    ? `Personalised roadmap for this role.`
    : `This roadmap applies to all roles in the ${r.branch} branch.`;

  const roadmap = roadmapItems.length
    ? `<div class="detail-divider"></div>
       <div class="detail-section">
         <div class="detail-label">${roadmapLabel}</div>
         <p class="roadmap-note">${roadmapNote}</p>
         <div class="roadmap-cards">
           ${roadmapItems.map(gd => `
             <div class="roadmap-card">
               <span class="roadmap-icon">${gd.icon}</span>
               <div>
                 <strong>${gd.title}</strong>
                 <ul>${gd.points.map(p => `<li>${p}</li>`).join("")}</ul>
               </div>
             </div>
           `).join("")}
         </div>
       </div>` : "";

  const noRoleContent = !g.overview && !g.steps?.length && !g.skills?.length && !g.resources?.length;

  const titleEl = document.getElementById("detail-title");
  if (titleEl) titleEl.textContent = r.title;

  document.getElementById("role-detail-content").innerHTML = `
    <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;margin-bottom:1rem;">
      <span class="branch-tag">${r.branch}</span>
      <span class="type-badge badge-${r.type}">${r.type === "core" ? "Core" : "Non-Core"}</span>
    </div>
    <p style="color:var(--muted);font-size:0.9rem;margin-bottom:1.25rem;line-height:1.6;">${r.description}</p>
    ${noRoleContent
      ? `<div class="empty" style="padding:1rem 0;"><div class="icon"><i class="fa fa-inbox"></i></div><p>No role guidance added yet</p></div>`
      : `<div class="detail-two-col">${overview}${steps}</div>
         <div class="detail-two-col">${skills}${resources}</div>`
    }
    ${roadmap}
  `;

  document.getElementById("role-detail-modal").classList.add("open");
}

function closeRoleDetail() {
  document.getElementById("role-detail-modal").classList.remove("open");
}

document.addEventListener("DOMContentLoaded", () => {
  const overlay = document.getElementById("role-detail-modal");
  if (overlay) {
    overlay.addEventListener("click", e => {
      if (e.target === overlay) closeRoleDetail();
    });
  }
  const prompt = document.getElementById("role-commit-prompt");
  if (prompt) {
    prompt.addEventListener("click", e => {
      if (e.target === prompt) prompt.classList.remove("open");
    });
  }
});
