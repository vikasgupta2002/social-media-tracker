"use strict";

const STORAGE_KEY = "contenttrack.posts.v1";
const PLATFORMS = ["Instagram", "Facebook", "YouTube", "LinkedIn", "X", "TikTok"];
const STATUSES = [
  { id: "idea",      label: "💡 Idea",      color: "#a855f7" },
  { id: "planned",   label: "🗓 Planned",   color: "#3b82f6" },
  { id: "editing",   label: "✂️ Editing",   color: "#f59e0b" },
  { id: "ready",     label: "✅ Ready",     color: "#00b8d9" },
  { id: "scheduled", label: "⏰ Scheduled", color: "#ec4899" },
  { id: "published", label: "🚀 Published", color: "#22c55e" },
];
const statusOf = (id) => STATUSES.find((s) => s.id === id) || STATUSES[0];
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const offsetDate = (days) => {
  const d = new Date(); d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const fmtDate = (str) => {
  if (!str) return "No date";
  const d = new Date(str + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};
const fmtTime = (t) => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
};

function seedPosts() {
  return [
    { id: uid(), sample: true, title: "Sample: Published Reel — apna real post add karke ise delete kar do",
      client: "Sample Brand", type: "Reel", platforms: ["Instagram", "Facebook", "YouTube"],
      status: "published", date: offsetDate(-2), time: "17:00", caption: "", hashtags: "#sample",
      cta: "", link: "", notes: "Sample data — footer se “Clear sample data” dabakar saaf kar sakte ho." },
    { id: uid(), sample: true, title: "Sample: Kal ke liye scheduled post",
      client: "Sample Brand", type: "Short", platforms: ["Instagram", "YouTube"],
      status: "scheduled", date: offsetDate(1), time: "17:00", caption: "", hashtags: "",
      cta: "", link: "", notes: "" },
    { id: uid(), sample: true, title: "Sample: Next week ka planned idea",
      client: "Sample Brand", type: "Carousel", platforms: ["Instagram", "LinkedIn"],
      status: "planned", date: offsetDate(5), time: "11:00", caption: "", hashtags: "",
      cta: "", link: "", notes: "Shoot / design pending." },
    { id: uid(), sample: true, title: "Sample: Editing mein chal raha video",
      client: "Sample Brand", type: "Video", platforms: ["YouTube"],
      status: "editing", date: offsetDate(3), time: "18:00", caption: "", hashtags: "",
      cta: "", link: "", notes: "" },
  ];
}

let posts;
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  posts = raw ? JSON.parse(raw) : seedPosts();
  if (!Array.isArray(posts)) posts = seedPosts();
} catch { posts = seedPosts(); }

let currentView = "board";
let calCursor = new Date(); calCursor.setDate(1);

function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(posts)); }
save();

function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(t._timer); t._timer = setTimeout(() => t.classList.add("hidden"), 2600);
}

function filtered() {
  const q = $("searchInput").value.trim().toLowerCase();
  const platform = $("platformFilter").value;
  const client = $("clientFilter").value;
  const status = $("statusFilter").value;
  return posts.filter((p) => {
    if (platform && !(p.platforms || []).includes(platform)) return false;
    if (client && p.client !== client) return false;
    if (status && p.status !== status) return false;
    if (q) {
      const hay = [p.title, p.client, p.caption, p.hashtags, p.cta, p.notes].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => `${a.date || "9999"}${a.time || ""}`.localeCompare(`${b.date || "9999"}${b.time || ""}`));
}

function badges(p) {
  return `<div class="badges">${(p.platforms || []).map((x) =>
    `<span class="badge b-${esc(x)}">${esc(x)}</span>`).join("")}</div>`;
}
function isOverdue(p) {
  return p.date && p.date < todayStr() && p.status !== "published";
}

function renderStats() {
  const t = todayStr();
  const weekEnd = offsetDate(7);
  const cards = [
    ["#eef1ff", posts.length, "Total posts tracked"],
    ["#22c55e", posts.filter((p) => p.status === "published").length, "🚀 Published / uploaded"],
    ["#ec4899", posts.filter((p) => p.status === "scheduled").length, "⏰ Scheduled"],
    ["#3b82f6", posts.filter((p) => ["idea", "planned"].includes(p.status)).length, "🗓 Planned + ideas"],
    ["#f59e0b", posts.filter((p) => p.date >= t && p.date <= weekEnd && p.status !== "published").length, "📅 Next 7 days"],
    ["#ef4444", posts.filter(isOverdue).length, "⚠️ Overdue (date nikal gayi)"],
  ];
  $("stats").innerHTML = cards.map(([color, n, label]) =>
    `<div class="stat"><b style="color:${color}">${n}</b><span>${label}</span></div>`).join("");
}

function renderNextUp() {
  const t = todayStr();
  const upcoming = posts
    .filter((p) => p.date >= t && p.status !== "published")
    .sort((a, b) => `${a.date}${a.time || ""}`.localeCompare(`${b.date}${b.time || ""}`))
    .slice(0, 4);
  $("nextUp").innerHTML = upcoming.length ? upcoming.map((p) => {
    const d = new Date(p.date + "T00:00:00");
    return `<div class="next-item" data-edit="${p.id}">
      <div class="next-date"><b>${d.getDate()}</b><span>${d.toLocaleDateString("en-IN", { month: "short" })}</span></div>
      <div><h4>${esc(p.title)}</h4>
      <p>${esc(p.client || "No client")} · ${fmtTime(p.time)} · ${statusOf(p.status).label}</p></div>
    </div>`;
  }).join("") : `<div class="empty">Kuch upcoming nahi hai. “+ New Post” se next post plan karo.</div>`;
}

function renderBoard(list) {
  $("boardView").innerHTML = STATUSES.map((s) => {
    const items = list.filter((p) => p.status === s.id);
    return `<div class="column" data-status="${s.id}">
      <div class="col-head"><h3>${s.label}</h3><span class="count">${items.length}</span></div>
      ${items.map((p) => `
        <article class="post-card" draggable="true" data-id="${p.id}">
          <h4>${esc(p.title)}</h4>
          <div class="meta">
            ${p.client ? `🏷 ${esc(p.client)}<br>` : ""}
            <span class="${isOverdue(p) ? "overdue" : ""}">📅 ${fmtDate(p.date)}${p.time ? " · " + fmtTime(p.time) : ""}${isOverdue(p) ? " · OVERDUE" : ""}</span><br>
            🎬 ${esc(p.type || "Post")}${p.cta ? ` · CTA: <b>${esc(p.cta)}</b>` : ""}
          </div>
          ${badges(p)}
          <div class="card-actions">
            <button class="mini" data-edit="${p.id}" type="button">Edit</button>
            ${p.status !== "published"
              ? `<button class="mini" data-publish="${p.id}" type="button">🚀 Published</button>`
              : (p.link ? `<a class="mini" style="text-align:center;text-decoration:none" href="${esc(p.link)}" target="_blank" rel="noopener">Open ↗</a>` : "")}
          </div>
        </article>`).join("") || `<div class="empty">Yaha kuch nahi hai.</div>`}
    </div>`;
  }).join("");

  document.querySelectorAll(".post-card").forEach((card) => {
    card.addEventListener("dragstart", (e) => e.dataTransfer.setData("text/plain", card.dataset.id));
    card.addEventListener("click", (e) => {
      if (!e.target.closest("button,a")) openModal(card.dataset.id);
    });
  });
  document.querySelectorAll(".column").forEach((col) => {
    col.addEventListener("dragover", (e) => { e.preventDefault(); col.classList.add("drag-over"); });
    col.addEventListener("dragleave", () => col.classList.remove("drag-over"));
    col.addEventListener("drop", (e) => {
      e.preventDefault(); col.classList.remove("drag-over");
      const post = posts.find((p) => p.id === e.dataTransfer.getData("text/plain"));
      if (post && post.status !== col.dataset.status) {
        post.status = col.dataset.status; save(); render();
        toast(`Status updated: ${statusOf(post.status).label}`);
      }
    });
  });
}

function renderCalendar(list) {
  const year = calCursor.getFullYear(), month = calCursor.getMonth();
  $("calTitle").textContent = calCursor.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());
  const byDate = {};
  list.forEach((p) => { if (p.date) (byDate[p.date] ||= []).push(p); });
  let html = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    .map((d) => `<div class="cal-dow">${d}</div>`).join("");
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const dayPosts = byDate[key] || [];
    html += `<div class="cal-day ${d.getMonth() !== month ? "other" : ""} ${key === todayStr() ? "today" : ""}" data-date="${key}">
      <div class="dnum">${d.getDate()}</div>
      ${dayPosts.map((p) =>
        `<button class="chip" type="button" data-edit="${p.id}" title="${esc(p.title)}"
          style="background:${statusOf(p.status).color}">${p.time ? fmtTime(p.time) + " · " : ""}${esc(p.title)}</button>`).join("")}
    </div>`;
  }
  $("calendarGrid").innerHTML = `<div class="cal-grid">${html}</div>`;
  document.querySelectorAll(".cal-day").forEach((day) => {
    day.addEventListener("click", (e) => {
      if (!e.target.closest("[data-edit]")) openModal(null, day.dataset.date);
    });
  });
}

function renderList(list) {
  $("listBody").innerHTML = list.map((p) => `<tr>
    <td style="white-space:nowrap" class="${isOverdue(p) ? "overdue" : ""}">${fmtDate(p.date)}<br><span class="meta">${fmtTime(p.time)}</span></td>
    <td><b>${esc(p.title)}</b>${p.cta ? `<br><span class="meta">CTA: ${esc(p.cta)}</span>` : ""}</td>
    <td>${esc(p.client || "—")}</td>
    <td>${badges(p)}</td>
    <td>${esc(p.type || "Post")}</td>
    <td><span class="pill" style="background:${statusOf(p.status).color}">${statusOf(p.status).label}</span></td>
    <td>${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">Open ↗</a>` : "—"}</td>
    <td><button class="mini" data-edit="${p.id}" type="button" style="padding:7px 14px">Edit</button></td>
  </tr>`).join("");
  $("listEmpty").classList.toggle("hidden", list.length > 0);
}

function renderClients() {
  const clients = [...new Set(posts.map((p) => p.client).filter(Boolean))].sort();
  const current = $("clientFilter").value;
  $("clientFilter").innerHTML = `<option value="">All clients / brands</option>` +
    clients.map((c) => `<option ${c === current ? "selected" : ""}>${esc(c)}</option>`).join("");
  $("clientList").innerHTML = clients.map((c) => `<option value="${esc(c)}">`).join("");
}

function render() {
  const list = filtered();
  renderStats(); renderNextUp(); renderClients();
  renderBoard(list); renderCalendar(list); renderList(list);
  document.querySelectorAll("[data-edit]").forEach((el) => {
    el.addEventListener("click", () => openModal(el.dataset.edit));
  });
  document.querySelectorAll("[data-publish]").forEach((el) => {
    el.addEventListener("click", () => {
      const post = posts.find((p) => p.id === el.dataset.publish);
      if (post) { post.status = "published"; save(); render(); toast("🚀 Published mark ho gaya!"); }
    });
  });
}

/* ---------- Modal ---------- */
function buildPlatformChecks(selected = ["Instagram", "Facebook", "YouTube"]) {
  $("platformChecks").innerHTML = PLATFORMS.map((name) =>
    `<label class="check"><input type="checkbox" value="${name}" ${selected.includes(name) ? "checked" : ""}> ${name}</label>`).join("");
}

function openModal(id = null, presetDate = null) {
  const post = id ? posts.find((p) => p.id === id) : null;
  $("modalTitle").textContent = post ? "Edit Post" : "New Post";
  $("fId").value = post?.id || "";
  $("fTitle").value = post?.title || "";
  $("fClient").value = post?.client || "";
  $("fType").value = post?.type || "Reel";
  $("fStatus").value = post?.status || "planned";
  $("fDate").value = post?.date || presetDate || todayStr();
  $("fTime").value = post?.time || "17:00";
  $("fCaption").value = post?.caption || "";
  $("fHashtags").value = post?.hashtags || "";
  $("fCta").value = post?.cta || "";
  $("fLink").value = post?.link || "";
  $("fNotes").value = post?.notes || "";
  buildPlatformChecks(post?.platforms?.length ? post.platforms : undefined);
  $("deleteBtn").classList.toggle("hidden", !post);
  $("duplicateBtn").classList.toggle("hidden", !post);
  $("modalBackdrop").classList.remove("hidden");
  setTimeout(() => $("fTitle").focus(), 50);
}
function closeModal() { $("modalBackdrop").classList.add("hidden"); }

$("postForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = $("fId").value;
  const data = {
    title: $("fTitle").value.trim(),
    client: $("fClient").value.trim(),
    type: $("fType").value,
    platforms: [...document.querySelectorAll("#platformChecks input:checked")].map((i) => i.value),
    status: $("fStatus").value,
    date: $("fDate").value,
    time: $("fTime").value,
    caption: $("fCaption").value.trim(),
    hashtags: $("fHashtags").value.trim(),
    cta: $("fCta").value.trim(),
    link: $("fLink").value.trim(),
    notes: $("fNotes").value.trim(),
  };
  if (!data.title) return;
  if (id) {
    const post = posts.find((p) => p.id === id);
    Object.assign(post, data); delete post.sample;
    toast("✅ Post updated");
  } else {
    posts.push({ id: uid(), ...data });
    toast("✅ Post add ho gaya");
  }
  save(); closeModal(); render();
});

$("deleteBtn").addEventListener("click", () => {
  const id = $("fId").value;
  if (!confirm("Ye post delete kar dein?")) return;
  posts = posts.filter((p) => p.id !== id);
  save(); closeModal(); render(); toast("🗑 Post deleted");
});
$("duplicateBtn").addEventListener("click", () => {
  const post = posts.find((p) => p.id === $("fId").value);
  if (!post) return;
  posts.push({ ...JSON.parse(JSON.stringify(post)), id: uid(), title: post.title + " (copy)", status: "planned" });
  save(); closeModal(); render(); toast("📋 Duplicate ban gaya — Planned mein hai");
});
$("newPostBtn").addEventListener("click", () => openModal());
$("closeModal").addEventListener("click", closeModal);
$("cancelBtn").addEventListener("click", closeModal);
$("modalBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

/* ---------- Views & filters ---------- */
document.querySelectorAll(".view-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentView = btn.dataset.view;
    document.querySelectorAll(".view-btn").forEach((b) => b.classList.toggle("active", b === btn));
    $("boardView").classList.toggle("hidden", currentView !== "board");
    $("calendarView").classList.toggle("hidden", currentView !== "calendar");
    $("listView").classList.toggle("hidden", currentView !== "list");
  });
});
["searchInput", "platformFilter", "clientFilter", "statusFilter"].forEach((id) =>
  $(id).addEventListener("input", render));

$("calPrev").addEventListener("click", () => { calCursor.setMonth(calCursor.getMonth() - 1); render(); });
$("calNext").addEventListener("click", () => { calCursor.setMonth(calCursor.getMonth() + 1); render(); });
$("calToday").addEventListener("click", () => { calCursor = new Date(); calCursor.setDate(1); render(); });

/* ---------- Import / Export ---------- */
function download(name, content, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("exportBtn").addEventListener("click", () => {
  const choice = confirm("OK = JSON backup download karo (import ke liye best)\nCancel = CSV download karo (Excel / Sheets ke liye)");
  if (choice) {
    download(`contenttrack-backup-${todayStr()}.json`,
      JSON.stringify({ app: "ContentTrack", exportedAt: new Date().toISOString(), posts }, null, 2),
      "application/json");
  } else {
    const rows = [["Date", "Time", "Title", "Client", "Platforms", "Type", "Status", "CTA", "Link", "Caption", "Hashtags", "Notes"]];
    posts.forEach((p) => rows.push([p.date, p.time, p.title, p.client, (p.platforms || []).join(" + "),
      p.type, p.status, p.cta, p.link, p.caption, p.hashtags, p.notes]));
    const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    download(`contenttrack-${todayStr()}.csv`, csv, "text/csv");
  }
  toast("⬇ Export download ho gaya");
});
$("importBtn").addEventListener("click", () => $("importFile").click());
$("importFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const incoming = Array.isArray(data) ? data : data.posts;
    if (!Array.isArray(incoming)) throw new Error("bad format");
    const clean = incoming.filter((p) => p && p.title).map((p) => ({
      id: p.id || uid(), title: String(p.title), client: p.client || "", type: p.type || "Reel",
      platforms: Array.isArray(p.platforms) ? p.platforms : [],
      status: STATUSES.some((s) => s.id === p.status) ? p.status : "planned",
      date: p.date || "", time: p.time || "17:00", caption: p.caption || "",
      hashtags: p.hashtags || "", cta: p.cta || "", link: p.link || "", notes: p.notes || "",
    }));
    const existingIds = new Set(posts.map((p) => p.id));
    const fresh = clean.filter((p) => !existingIds.has(p.id));
    posts = posts.concat(fresh);
    save(); render();
    toast(`✅ ${fresh.length} posts import ho gaye`);
  } catch {
    alert("Import fail hua — ye ContentTrack ki JSON file nahi lagti.");
  }
  e.target.value = "";
});

$("clearSamplesBtn").addEventListener("click", () => {
  if (!posts.some((p) => p.sample)) { toast("Sample data pehle se clear hai"); return; }
  if (!confirm("Sample posts delete kar dein? Tumhare real posts safe rahenge.")) return;
  posts = posts.filter((p) => !p.sample);
  save(); render(); toast("🧹 Sample data clear ho gaya");
});

render();
