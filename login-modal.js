// ── Unified Login Modal ──────────────────────────────────────
// Login: single form (email + password), auto-detects student vs guide.
// Register: Student or Guide toggle, guide needs admin approval.

(function () {
  const HTML = `
  <div class="modal-overlay" id="unified-login-modal">
    <div class="modal" style="max-width:420px;">

      <div class="modal-header">
        <div>
          <h2 id="ulm-title">Sign In</h2>
          <p class="modal-sub" id="ulm-sub">Welcome back — enter your details below.</p>
        </div>
        <button class="modal-close" onclick="closeLoginModal()"><i class="fa fa-times"></i></button>
      </div>

      <!-- Login / Register tabs -->
      <div style="display:flex;gap:0.4rem;margin-bottom:1.5rem;">
        <button id="ulm-tab-login" class="tab active" onclick="ulmSwitchTab('login')">Login</button>
        <button id="ulm-tab-reg"   class="tab"        onclick="ulmSwitchTab('register')">Register</button>
      </div>

      <!-- ── LOGIN FORM ── -->
      <div id="ulm-login-form">
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="ulm-l-email" placeholder="you@college.edu">
        </div>
        <div class="form-group">
          <label>Password</label>
          <div class="pass-wrap">
            <input type="password" id="ulm-l-pass" placeholder="••••••••">
            <button type="button" class="pass-eye" onclick="ulmTogglePass('ulm-l-pass',this)" tabindex="-1"><i class="fa fa-eye"></i></button>
          </div>
        </div>
        <p id="ulm-l-err" class="ulm-err"></p>
        <button class="btn btn-primary" style="width:100%" onclick="ulmDoLogin()">Login</button>
      </div>

      <!-- ── REGISTER FORM ── -->
      <div id="ulm-reg-form" style="display:none;">

        <!-- Who are you registering as -->
        <div class="ulm-reg-toggle">
          <button id="ulm-rt-student" class="ulm-rt-btn active" onclick="ulmRegType('student')">
            <i class="fa fa-graduation-cap"></i> Student
          </button>
          <button id="ulm-rt-guide" class="ulm-rt-btn" onclick="ulmRegType('guide')">
            <i class="fa fa-compass"></i> Guide
          </button>
        </div>

        <!-- Common fields -->
        <div class="form-group"><label>Full Name</label><input type="text" id="ulm-r-name" placeholder="Your name"></div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" id="ulm-r-email" placeholder="you@gmail.com or you@nbkrist.org">
          <small id="ulm-r-email-hint" style="font-size:0.75rem;color:var(--muted);margin-top:0.3rem;display:block;">Use your Gmail or @nbkrist.org email.</small>
        </div>
        <div class="form-group"><label>Password</label>
          <div class="pass-wrap">
            <input type="password" id="ulm-r-pass" placeholder="Min 6 characters">
            <button type="button" class="pass-eye" onclick="ulmTogglePass('ulm-r-pass',this)" tabindex="-1"><i class="fa fa-eye"></i></button>
          </div>
        </div>
        <div class="form-group"><label id="ulm-r-branch-label">Your Branch</label><select id="ulm-r-branch"></select></div>

        <!-- Guide-only fields -->
        <div id="ulm-guide-fields" style="display:none;">
          <div class="form-group">
            <label>Role you want to guide</label>
            <select id="ulm-r-role" onchange="ulmOnRoleChange()"><option value="">Select branch first</option></select>
          </div>
          <!-- New role fields — shown when "Propose a new role" is selected -->
          <div id="ulm-new-role-fields" style="display:none;">
            <div class="form-group">
              <label>New Role Name</label>
              <input type="text" id="ulm-r-new-role-name" placeholder="e.g. Cybersecurity Analyst">
            </div>
            <div class="form-group">
              <label>Brief Description</label>
              <textarea id="ulm-r-new-role-desc" placeholder="What does this role involve?" style="min-height:60px;"></textarea>
            </div>
          </div>
          <div class="form-group">
            <label>Short Bio <span style="font-weight:400;color:var(--muted)">(optional)</span></label>
            <textarea id="ulm-r-bio" placeholder="Tell students a bit about yourself..." style="min-height:65px;"></textarea>
          </div>
          <p class="ulm-note"><i class="fa fa-info-circle"></i> Guide registrations are reviewed by the admin before activation.</p>
        </div>

        <p id="ulm-r-err" class="ulm-err"></p>
        <p id="ulm-r-ok"  class="ulm-ok"  style="display:none;"></p>
        <button class="btn btn-primary" style="width:100%" id="ulm-r-submit" onclick="ulmDoRegister()">Create Account</button>
      </div>

    </div>
  </div>`;

  let _regType = "student";
  let _branches = [];
  let _roles = [];

  document.addEventListener("DOMContentLoaded", async () => {
    document.body.insertAdjacentHTML("beforeend", HTML);

    document.getElementById("unified-login-modal").addEventListener("click", function (e) {
      if (e.target === this) closeLoginModal();
    });

    // Enter key on login
    ["ulm-l-email","ulm-l-pass"].forEach(id => {
      document.getElementById(id).addEventListener("keydown", e => { if (e.key === "Enter") ulmDoLogin(); });
    });

    try {
      const d = await getData();
      _branches = d.branches;
      _roles    = d.roles;
    } catch (_) {}

    _fillBranches("ulm-r-branch");

    document.getElementById("ulm-r-branch").addEventListener("change", function () {
      _fillRoles(this.value);
    });
    _fillRoles(_branches[0] || "");

    await _ulmRefreshNavState();
  });

  function _fillBranches(selId) {
    const sel = document.getElementById(selId);
    if (!sel) return;
    sel.innerHTML = _branches.map(b => `<option value="${b}">${b}</option>`).join("");
  }

  function _fillRoles(branch) {
    const sel = document.getElementById("ulm-r-role");
    if (!sel) return;
    const filtered = _roles.filter(r => r.branch === branch);
    sel.innerHTML = (filtered.length
      ? filtered.map(r => `<option value="${r.title}">${r.title}</option>`).join("")
      : `<option value="">No roles for this branch yet</option>`)
      + `<option value="__new__">+ Propose a new role…</option>`;
    ulmOnRoleChange();
  }

  window.ulmOnRoleChange = function () {
    const val = document.getElementById("ulm-r-role")?.value;
    const newFields = document.getElementById("ulm-new-role-fields");
    if (newFields) newFields.style.display = val === "__new__" ? "block" : "none";
  };

  // ── Tab switch ───────────────────────────────────────────
  window.ulmSwitchTab = function (tab) {
    document.getElementById("ulm-login-form").style.display = tab === "login"    ? "block" : "none";
    document.getElementById("ulm-reg-form").style.display   = tab === "register" ? "block" : "none";
    document.getElementById("ulm-tab-login").classList.toggle("active", tab === "login");
    document.getElementById("ulm-tab-reg").classList.toggle("active",   tab === "register");
    document.getElementById("ulm-title").textContent = tab === "login" ? "Sign In" : "Create Account";
    document.getElementById("ulm-sub").textContent   = tab === "login"
      ? "Welcome back — enter your details below."
      : "Join Pre-Yeah to track your career interests.";
    document.getElementById("ulm-l-err").style.display = "none";
    document.getElementById("ulm-r-err").style.display = "none";
    document.getElementById("ulm-r-ok").style.display  = "none";
  };

  // ── Register type toggle ─────────────────────────────────
  window.ulmRegType = function (type) {
    _regType = type;
    document.getElementById("ulm-rt-student").classList.toggle("active", type === "student");
    document.getElementById("ulm-rt-guide").classList.toggle("active",   type === "guide");
    document.getElementById("ulm-guide-fields").style.display = type === "guide" ? "block" : "none";
    document.getElementById("ulm-r-branch-label").textContent = type === "guide" ? "Branch you want to guide" : "Your Branch";
    document.getElementById("ulm-r-submit").textContent = type === "guide" ? "Submit Registration" : "Create Account";
    // Update email hint
    const hint = document.getElementById("ulm-r-email-hint");
    if (type === "guide") {
      document.getElementById("ulm-r-email").placeholder = "you@nbkrist.org";
      hint.textContent = "Guides must use a @nbkrist.org email.";
      hint.style.color = "var(--muted)";
    } else {
      document.getElementById("ulm-r-email").placeholder = "you@gmail.com or you@nbkrist.org";
      hint.textContent = "Use your Gmail or @nbkrist.org email.";
      hint.style.color = "var(--muted)";
    }
    if (type === "guide") _fillRoles(document.getElementById("ulm-r-branch").value);
  };

  // ── Login (auto-detects student → guide → admin) ────────────
  window.ulmDoLogin = async function () {
    const email = document.getElementById("ulm-l-email").value.trim();
    const pass  = document.getElementById("ulm-l-pass").value;
    const err   = document.getElementById("ulm-l-err");
    err.style.display = "none";
    if (!email || !pass) { err.textContent = "Please enter your email and password."; err.style.display = "block"; return; }

    // 1. Try student — check a students profile row exists
    try {
      await studentLogin(email, pass);
      const student = await getStudentSession();
      if (student) {
        closeLoginModal();
        await _ulmRefreshNavState();
        if (typeof onStudentLoggedIn === "function") onStudentLoggedIn();
        return;
      }
      await _sb.auth.signOut();
      sessionStorage.removeItem("pp_student");
    } catch (_) { await _sb.auth.signOut().catch(() => {}); }

    // 2. Try guide — check an approved guides row exists
    try {
      const guide = await guideLogin(email, pass);
      if (guide) { closeLoginModal(); location.href = "guide.html"; return; }
      await _sb.auth.signOut();
    } catch (_) { await _sb.auth.signOut().catch(() => {}); }

    // 3. Try admin — any Supabase auth user with no student/guide profile
    try {
      await adminLogin(email, pass);
      closeLoginModal();
      location.href = "admin.html";
      return;
    } catch (_) {}

    err.textContent = "Invalid email or password.";
    err.style.display = "block";
  };

  // ── Register ─────────────────────────────────────────────
  window.ulmDoRegister = async function () {
    const name   = document.getElementById("ulm-r-name").value.trim();
    const email  = document.getElementById("ulm-r-email").value.trim().toLowerCase();
    const pass   = document.getElementById("ulm-r-pass").value;
    const branch = document.getElementById("ulm-r-branch").value;
    const err    = document.getElementById("ulm-r-err");
    const ok     = document.getElementById("ulm-r-ok");
    err.style.display = "none"; ok.style.display = "none";
    if (!name || !email || !pass) { err.textContent = "Please fill all required fields."; err.style.display = "block"; return; }

    // ── Email domain validation ──
    const isNbrist = email.endsWith("@nbkrist.org");
    const isGmail  = email.endsWith("@gmail.com");

    if (_regType === "guide") {
      if (!isNbrist) {
        err.textContent = "Guides must register with a @nbkrist.org email address.";
        err.style.display = "block"; return;
      }
    } else {
      if (!isGmail && !isNbrist) {
        err.textContent = "Students must use a Gmail (@gmail.com) or college (@nbkrist.org) email.";
        err.style.display = "block"; return;
      }
    }

    try {
      if (_regType === "student") {
        await studentRegister(name, branch, email, pass);
        await getStudentSession();
        closeLoginModal();
        await _ulmRefreshNavState();
        if (typeof onStudentLoggedIn === "function") onStudentLoggedIn();
      } else {
        const roleSel  = document.getElementById("ulm-r-role").value;
        const roleName = roleSel === "__new__"
          ? document.getElementById("ulm-r-new-role-name").value.trim()
          : roleSel;
        const roleDesc = roleSel === "__new__"
          ? document.getElementById("ulm-r-new-role-desc").value.trim()
          : "";
        const bio      = document.getElementById("ulm-r-bio").value.trim();
        if (!roleName) {
          err.textContent = roleSel === "__new__"
            ? "Please enter the name of the new role."
            : "Please select a role to guide.";
          err.style.display = "block"; return;
        }
        // Append description to bio if proposing a new role
        const fullBio = roleDesc ? `[New role: ${roleDesc}]${bio ? " — " + bio : ""}` : bio;
        await guideRegister(name, email, pass, branch, [roleName], fullBio);
        ok.textContent = "Registration submitted! The admin will review and activate your account.";
        ok.style.display = "block";
        document.getElementById("ulm-r-submit").disabled = true;
        setTimeout(closeLoginModal, 3000);
      }
    } catch (e) { 
      // Provide user-friendly error messages
      let errorMsg = e.message;
      if (errorMsg.includes("Invalid API key") || errorMsg.includes("API")) {
        errorMsg = "Database connection error. Please contact the administrator or try again later.";
      } else if (errorMsg.includes("already registered") || errorMsg.includes("already exists")) {
        errorMsg = "This email is already registered. Please try logging in instead.";
      } else if (errorMsg.includes("network") || errorMsg.includes("fetch")) {
        errorMsg = "Network error. Please check your internet connection and try again.";
      }
      err.textContent = errorMsg; 
      err.style.display = "block"; 
    }
  };

  // ── Nav state refresh ────────────────────────────────────
  window._ulmRefreshNavState = async function _ulmRefreshNavState() {
    const loginBtn  = document.getElementById("nav-login-btn");
    if (!loginBtn) return;

    const student = await getStudentSession();
    const guide   = await getGuideSession();
    let isAdmin = false;
    
    if (!student && !guide) {
      // Check for admin session - any Supabase auth user without student/guide profile
      try {
        const { data: sessionData } = await _sb.auth.getSession();
        if (sessionData.session) {
          // Check if this user is NOT a student or guide
          const userId = sessionData.session.user.id;
          const { data: studentCheck } = await _sb.from("students").select("id").eq("id", userId).single();
          const { data: guideCheck } = await _sb.from("guides").select("id").eq("id", userId).single();
          
          // If user exists in auth but not in students or guides, they're admin
          if (!studentCheck && !guideCheck) {
            isAdmin = true;
          }
        }
      } catch (e) {
        console.warn("Session check failed:", e);
      }
    }

    const isLoggedIn = !!(student || guide || isAdmin);

    // Toggle nav-logged-in class so CSS can hide theme-toggle on mobile when logged in
    const navEl = document.querySelector("nav");
    if (navEl) navEl.classList.toggle("nav-logged-in", isLoggedIn);

    // Hide old separate elements
    loginBtn.style.display = "none";
    ["nav-user-chip","nav-logout-btn","nav-admin-dash-btn"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });

    let wrap = document.getElementById("nav-user-dropdown-wrap");

    if (student || guide || isAdmin) {
      let label, dashHref = null;
      if (student)    label = `${student.name.split(" ")[0]} · Student`;
      else if (guide) { label = `${guide.name.split(" ")[0]} · Guide`; dashHref = "guide.html"; }
      else          { label = "Admin"; dashHref = "admin.html"; }

      if (!wrap) {
        wrap = document.createElement("div");
        wrap.id = "nav-user-dropdown-wrap";
        wrap.className = "user-dropdown-wrap";
        wrap.innerHTML = `
          <button class="user-chip-btn" id="nav-chip-btn" onclick="ulmToggleDropdown(event)">
            <i class="fa fa-user-circle"></i>
            <span id="nav-chip-label"></span>
            <i class="fa fa-chevron-down chip-caret"></i>
          </button>
          <a class="nav-desktop-dashboard" id="nav-desktop-dash" href="#" style="display:none">
            <i class="fa fa-gauge"></i> Dashboard
          </a>
          <button class="nav-desktop-logout" id="nav-desktop-logout" style="display:none" onclick="_ulmLogout()">
            <i class="fa fa-right-from-bracket"></i> Sign Out
          </button>
          <div class="user-dropdown-menu" id="nav-user-menu">
            <a id="udm-dashboard" class="udm-item" href="admin.html" style="display:none;">
              <i class="fa fa-gauge"></i> Dashboard
            </a>
            <button class="udm-item" onclick="ulmToggleThemeFromMenu()">
              <i class="fa fa-circle-half-stroke"></i> <span id="udm-theme-label">Change Theme</span>
            </button>
            <hr class="udm-divider">
            <button class="udm-item udm-danger" onclick="_ulmLogout()">
              <i class="fa fa-right-from-bracket"></i> Sign Out
            </button>
          </div>`;
        loginBtn.parentNode.insertBefore(wrap, loginBtn);

        // Close on outside click
        document.addEventListener("click", e => {
          if (!wrap.contains(e.target)) {
            document.getElementById("nav-user-menu")?.classList.remove("open");
          }
        });
      }

      document.getElementById("nav-chip-label").textContent = label;

      // Desktop dashboard button — only for admin/guide
      const desktopDash = document.getElementById("nav-desktop-dash");
      if (desktopDash) {
        if (dashHref) { desktopDash.href = dashHref; desktopDash.style.display = "flex"; }
        else          { desktopDash.style.display = "none"; }
      }
      
      // Desktop logout button — show for all logged in users
      const desktopLogout = document.getElementById("nav-desktop-logout");
      if (desktopLogout) {
        desktopLogout.style.display = "flex";
      }

      // Dropdown dashboard item (mobile)
      const dashItem = document.getElementById("udm-dashboard");
      if (dashHref) { dashItem.href = dashHref; dashItem.style.display = "flex"; }
      else          { dashItem.style.display = "none"; }

      // Theme label
      const isDark = document.body.classList.contains("dark");
      document.getElementById("udm-theme-label").textContent = isDark ? "Light Mode" : "Dark Mode";

      wrap.classList.add("visible");
      loginBtn.style.display = "none";
    } else {
      if (wrap) wrap.classList.remove("visible");
      loginBtn.style.display = "inline-flex";
    }
  }

  window.ulmToggleDropdown = function (e) {
    e.stopPropagation();
    const menu = document.getElementById("nav-user-menu");
    menu.classList.toggle("open");
    // Sync theme label every time dropdown opens
    if (menu.classList.contains("open")) {
      const lbl = document.getElementById("udm-theme-label");
      if (lbl) lbl.textContent = document.body.classList.contains("dark") ? "Light Mode" : "Dark Mode";
    }
  };

  window.ulmToggleThemeFromMenu = function () {
    toggleTheme();
    const isDark = document.body.classList.contains("dark");
    const lbl = document.getElementById("udm-theme-label");
    if (lbl) lbl.textContent = isDark ? "Light Mode" : "Dark Mode";
    document.getElementById("nav-user-menu")?.classList.remove("open");
  };

  window.openLoginModal = function (startTab) {
    ulmSwitchTab(startTab || "login");
    document.getElementById("unified-login-modal").classList.add("open");
  };
  window.closeLoginModal = function () {
    document.getElementById("unified-login-modal").classList.remove("open");
    // Clear all inputs
    ["ulm-l-email","ulm-l-pass","ulm-r-name","ulm-r-email","ulm-r-pass",
     "ulm-r-new-role-name","ulm-r-new-role-desc","ulm-r-bio"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    // Reset password eye icons back to hidden
    document.querySelectorAll(".pass-eye i").forEach(i => i.className = "fa fa-eye");
    document.querySelectorAll(".pass-wrap input[type='text']").forEach(i => i.type = "password");
    // Reset errors, ok messages, submit button
    ["ulm-l-err","ulm-r-err","ulm-r-ok"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });
    document.getElementById("ulm-r-submit").disabled = false;
    const newFields = document.getElementById("ulm-new-role-fields");
    if (newFields) newFields.style.display = "none";
    // Reset to login tab
    ulmSwitchTab("login");
  };
  window.ulmTogglePass = function (inputId, btn) {
    const input = document.getElementById(inputId);
    const isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";
    btn.querySelector("i").className = isHidden ? "fa fa-eye-slash" : "fa fa-eye";
  };

  window._ulmLogout = async function () {
    document.getElementById("nav-user-menu")?.classList.remove("open");
    const student = await getStudentSession();
    const guide   = await getGuideSession();
    if (student)    await studentLogout();
    else if (guide) await guideLogout();
    else            await adminLogout();
    const navEl = document.querySelector("nav");
    if (navEl) navEl.classList.remove("nav-logged-in");
    await _ulmRefreshNavState();
    if (typeof onUserLoggedOut === "function") onUserLoggedOut();
  };
})();
