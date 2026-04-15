// ── Mobile Nav Drawer ────────────────────────────────────────
function openDrawer() {
  document.getElementById("nav-drawer").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeDrawer() {
  document.getElementById("nav-drawer").classList.remove("open");
  document.body.style.overflow = "";
}

// ── Branch warning toast ──────────────────────────────────────
let _toastTimer = null;

function showBranchToast(msgOrEl, anchorEl) {
  // Signature: showBranchToast(msg, anchor?) or showBranchToast(anchor)
  let msg = null;
  let anchor = null;

  if (typeof msgOrEl === "string") {
    msg    = msgOrEl;
    anchor = anchorEl || null;
  } else if (msgOrEl instanceof Element) {
    anchor = msgOrEl;
  }

  let toast = document.getElementById("branch-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "branch-toast";
    toast.className = "branch-toast";
    document.body.appendChild(toast);
  }

  const message = msg || "Select a branch first to access Roles &amp; Beyond";
  toast.innerHTML = `
    <i class="fa fa-triangle-exclamation"></i>
    <span>${message}</span>
    <button class="branch-toast-close" onclick="hideBranchToast()" aria-label="Dismiss">&times;</button>
  `;

  // Position below the anchor element if provided
  if (anchor) {
    const rect = anchor.getBoundingClientRect();
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    toast.style.position  = "fixed";
    toast.style.top       = (rect.bottom + 10) + "px";
    toast.style.left      = "";
    toast.style.right     = "";
    toast.style.transform = "none";

    // After inserting content, centre under the anchor
    requestAnimationFrame(() => {
      const tw = toast.offsetWidth;
      const anchorCx = rect.left + rect.width / 2;
      let left = anchorCx - tw / 2;
      // Clamp to viewport with 12px margin
      left = Math.max(12, Math.min(left, window.innerWidth - tw - 12));
      toast.style.left = left + "px";

      // Arrow: offset so it points at the anchor centre
      const arrowLeft = Math.min(Math.max(anchorCx - left - 8, 12), tw - 28);
      toast.style.setProperty("--arrow-left", arrowLeft + "px");
    });
  } else {
    // Fallback: top-right
    toast.style.top   = "74px";
    toast.style.right = "1.25rem";
    toast.style.left  = "";
    toast.style.setProperty("--arrow-left", "auto");
  }

  // Shake if already visible, else show
  if (toast.classList.contains("show")) {
    toast.classList.remove("shake");
    void toast.offsetWidth;
    toast.classList.add("shake");
  } else {
    toast.classList.add("show");
  }

  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => hideBranchToast(), 4000);
}

function hideBranchToast() {
  const toast = document.getElementById("branch-toast");
  if (toast) toast.classList.remove("show");
  clearTimeout(_toastTimer);
}

document.addEventListener("DOMContentLoaded", () => {
  const backdrop = document.querySelector(".nav-drawer-backdrop");
  if (backdrop) backdrop.addEventListener("click", closeDrawer);

  // Intercept branch-dependent links when no branch is selected
  document.querySelectorAll("[data-branch-link]").forEach(el => {
    el.addEventListener("click", e => {
      const branch = sessionStorage.getItem("pp_branch") ||
                     new URLSearchParams(location.search).get("branch");
      if (!branch) {
        e.preventDefault();
        showBranchToast(e.currentTarget);
      }
    });
  });
});
