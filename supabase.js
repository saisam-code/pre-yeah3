// ── Supabase CRUD helpers ────────────────────────────────────
// _sb is defined in app.js (loaded before this file).

// ── Roles ─────────────────────────────────────────────────────
async function saveRole(role, id = null) {
  const payload = {
    title:              role.title,
    branch:             role.branch,
    type:               role.type,
    description:        role.description,
    guidance_overview:  role.guidance.overview,
    guidance_steps:     role.guidance.steps,
    guidance_skills:    role.guidance.skills,
    guidance_resources: role.guidance.resources,
  };

  if (id) {
    const { data, error } = await _sb.from("roles").update(payload).eq("id", id).select().single();
    if (error) throw new Error(error.message);
    return data;
  } else {
    const { data, error } = await _sb.from("roles").insert(payload).select().single();
    if (error) throw new Error(error.message);
    return data;
  }
}

async function deleteRole(id) {
  // Cascade handled by FK in schema; also delete linked guidance entries explicitly
  await _sb.from("guidance").delete().eq("role_id", id);
  const { error } = await _sb.from("roles").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ── Branches ──────────────────────────────────────────────────
async function saveBranch(name) {
  const { error } = await _sb.from("branches").upsert({ name }, { onConflict: "name" });
  if (error) throw new Error(error.message);
}

async function deleteBranch(name) {
  // Cascade delete roles in this branch first
  const { data: roles } = await _sb.from("roles").select("id").eq("branch", name);
  if (roles?.length) {
    for (const r of roles) {
      await _sb.from("guidance").delete().eq("role_id", r.id);
    }
    await _sb.from("roles").delete().eq("branch", name);
  }
  const { error } = await _sb.from("branches").delete().eq("name", name);
  if (error) throw new Error(error.message);
}

// ── Beyond (Supabase table: "beyond") ────────────────────────
async function saveBeyond(entry, id = null) {
  const payload = {
    title:       entry.title,
    branch:      entry.branch,
    category:    entry.category,
    description: entry.description,
    howto:       entry.howto,
    skills:      entry.skills    || [],
    resources:   entry.resources || [],
  };

  if (id) {
    const { error } = await _sb.from("beyond").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await _sb.from("beyond").insert(payload);
    if (error) throw new Error(error.message);
  }
}

async function deleteBeyond(id) {
  const { error } = await _sb.from("beyond").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ── Guidance ──────────────────────────────────────────────────
async function saveGuidance(entry, id = null) {
  const payload = {
    title:   entry.title,
    branch:  entry.branch,
    icon:    entry.icon || "*",
    points:  entry.points,
    role_id: entry.roleId || null,
  };

  if (id) {
    const { error } = await _sb.from("guidance").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await _sb.from("guidance").insert(payload);
    if (error) throw new Error(error.message);
  }
}

async function deleteGuidance(id) {
  const { error } = await _sb.from("guidance").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ── Role Interest (admin read) ────────────────────────────────
async function fetchAllRoleInterest() {
  const { data, error } = await _sb.from("role_interest").select("*, students(name, email)");
  if (error) throw new Error(error.message);
  return (data || []).map(d => ({
    ...d,
    students: d.students || { name: "—", email: "—" }
  }));
}

// ── Guides (admin) ────────────────────────────────────────────
async function fetchAllGuides() {
  const { data, error } = await _sb.from("guides").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data || [];
}

async function setGuideStatusDB(id, status) {
  const { error } = await _sb.from("guides").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
}

async function deleteGuideDB(id) {
  const { error } = await _sb.from("guides").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

async function updateGuideRoles(id, roleNames) {
  const { error } = await _sb.from("guides").update({ role_names: roleNames }).eq("id", id);
  if (error) throw new Error(error.message);
}
