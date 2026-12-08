/* =========================================================
   PUP LMS – app.js (vanilla JavaScript, no frameworks)

   1. DATA        – edit course info here
   2. STATE       – what the app remembers (saved in the browser)
   3. HELPERS     – progress, dates, icons, theme, modal, toast
   4. ROUTER      – shows the right screen for the URL hash
   5. SCREENS     – one render function per screen
   6. EVENTS      – clicks, forms, carousel, file upload
   Everything is simulated: no server, no real upload.
   ========================================================= */

/* ---------- 1. DATA ---------- */
const ENROLLMENT_KEY = "PUP-2026"; // demo key for every course
const COLLEGE = "College of Computer and Information Sciences";
const SEMESTER = "1st Semester";
const ACAD_YEAR = "A.Y. 2026–2027";

// The prototype's "today" (matches the dashboard design: Wednesday, 4 November 2026).
// Used for due dates, "Overdue" status and the Unsubmit deadline.
const SIM_NOW = new Date(2026, 10, 4, 12, 0);

// Departments and sections offered in this prototype.
// Only Computer Science (BSCS) has a course catalog. BSIT is a demonstration option only.
const DEPARTMENTS = {
  BSCS: { name: "Computer Science (BSCS)", sections: ["BSCS 3-4", "BSCS 3-3"] },
  BSIT: { name: "Information Technology (BSIT)", example: true },
};
const PRIMARY_SECTION = "BSCS 3-4"; // the demo student's own section

// Every course in the catalog and in "My courses": a BSCS 3rd-year load, 1st Semester, A.Y. 2026–2027.
// Sample data for this prototype only (not verified PUP curriculum information).
// progress = progress already earned before the items shown in the course workspace.
const COURSES = [
  // BSCS 3-4 – primary demo section (the student is enrolled in these)
  { id: "comp009-34", code: "COMP 009", name: "Computer Programming 2",          section: "BSCS 3-4", progress: 65, next: "Programming exercise 4" },
  { id: "math008-34", code: "MATH 008", name: "Discrete Mathematics",            section: "BSCS 3-4", progress: 50, next: "Logic quiz 2" },
  { id: "comp017-34", code: "COMP 017", name: "Human-Computer Interaction",      section: "BSCS 3-4", progress: 75, next: "Usability evaluation" },
  { id: "comp019-34", code: "COMP 019", name: "Automata Theory and Formal Languages", section: "BSCS 3-4", progress: 80, next: "Problem set 3" },
  { id: "comp020-34", code: "COMP 020", name: "Software Engineering 1",          section: "BSCS 3-4", progress: 60, next: "Project proposal draft" },
  { id: "geed028-34", code: "GEED 028", name: "The Life and Works of Rizal",     section: "BSCS 3-4", progress: 70, next: "Reading reflection" },
  // Enrollment demo: offered to BSCS 3-4 but the student is NOT enrolled yet (enroll from the catalog)
  { id: "comp021-34", code: "COMP 021", name: "Principles of Programming Languages", section: "BSCS 3-4", progress: 0, next: "Language evaluation criteria" },
  // BSCS 3-3 – second example section (same subjects, not yet enrolled)
  { id: "comp009-33", code: "COMP 009", name: "Computer Programming 2",          section: "BSCS 3-3", progress: 0, next: "Programming exercise 4" },
  { id: "math008-33", code: "MATH 008", name: "Discrete Mathematics",            section: "BSCS 3-3", progress: 0, next: "Logic quiz 2" },
  { id: "comp017-33", code: "COMP 017", name: "Human-Computer Interaction",      section: "BSCS 3-3", progress: 0, next: "Usability evaluation" },
  { id: "comp019-33", code: "COMP 019", name: "Automata Theory and Formal Languages", section: "BSCS 3-3", progress: 0, next: "Problem set 3" },
  { id: "comp020-33", code: "COMP 020", name: "Software Engineering 1",          section: "BSCS 3-3", progress: 0, next: "Project proposal draft" },
  { id: "geed028-33", code: "GEED 028", name: "The Life and Works of Rizal",     section: "BSCS 3-3", progress: 0, next: "Reading reflection" },
];
const INITIAL_ENROLLED = ["comp009-34", "math008-34", "comp017-34", "comp019-34", "comp020-34", "geed028-34"];
// Course ids used by earlier versions of the prototype -> current ids (keeps saved progress and old links working)
const LEGACY_IDS = {
  "comp009-xx": "comp009-34", "math008-xx": "math008-34", "comp017-xx": "comp017-34",
  "comp009-yy": "comp009-33", "math008-yy": "math008-33", "comp017-yy": "comp017-33",
  "pathfit3-xx": "comp019-34", "geed005-xx": "comp020-34", "geed002-xx": "geed028-34",
};

/* Course content, keyed by course code (both sections share the same content).
   Item types:
     announcements – course announcements list
     lesson        – learning material; student can "Mark as done"
     assignment    – needs a file; completed by "Turn in" (no Mark as done)
     quiz          – assessment (taken outside this prototype)
     activity      – other activity; details posted by the instructor
   Only Computer Programming 2 has full content in the designs; other courses
   get a minimal General + Current activities workspace built from COURSES. */
const COURSE_CONTENT = {
  comp009: {
    description: "Build on programming fundamentals through classes, objects, encapsulation, and inheritance. Apply these concepts in guided lessons and coding exercises.",
    outcomes: [
      "Explain how classes and objects are used to model data and behavior.",
      "Apply encapsulation to protect an object's data.",
      "Use inheritance to reuse and extend existing classes.",
      "Apply these concepts in guided lessons and coding exercises.",
    ],
    announcements: [{ title: "Welcome to Computer Programming 2", body: "Read the course overview and review the first lesson before starting your activities.", date: "Nov 02, 2026" }],
    sections: [
      { id: "general", title: "General", items: [{ id: "announcements", type: "announcements", title: "Announcements" }] },
      { id: "week7", title: "Week 7 · Object-oriented programming", dates: "Nov 02 – Nov 08, 2026", items: [
        { id: "lesson-1", type: "lesson", title: "Lesson 1: Classes and objects", date: "Nov 02, 2026",
          body: [
            "A class is a blueprint. It describes the data (attributes) and the actions (methods) that a group of objects share. An object is one instance created from that class, with its own values.",
            ["Declare attributes and methods inside a class.", "Create an object with the new keyword and the class constructor.", "Each object keeps its own state, even when created from the same class."],
            "class Student {\n  String name;\n  void greet() {\n    System.out.println(\"Hi, \" + name);\n  }\n}\n\nStudent s = new Student();\ns.name = \"Juan\";\ns.greet();",
          ] },
        { id: "lesson-2", type: "lesson", title: "Lesson 2: Encapsulation", date: "Nov 03, 2026",
          body: [
            "Encapsulation keeps an object's data safe by hiding it inside the class. Other code changes the data only through methods that the class provides.",
            ["Make attributes private.", "Provide public getter and setter methods.", "Validate values inside setters before saving them."],
            "class Account {\n  private double balance;\n\n  public double getBalance() { return balance; }\n\n  public void deposit(double amount) {\n    if (amount > 0) balance += amount;\n  }\n}",
          ] },
        { id: "lesson-3", type: "lesson", title: "Lesson 3: Inheritance", date: "Nov 04, 2026",
          body: [
            "Inheritance lets a new class (subclass) reuse the attributes and methods of an existing class (superclass), then add or change behavior.",
            ["Use extends to create a subclass.", "Call the superclass constructor with super(...).", "Override a method to change its behavior in the subclass."],
            "class Person {\n  String name;\n  void introduce() { System.out.println(\"I am \" + name); }\n}\n\nclass Student extends Person {\n  @Override\n  void introduce() { System.out.println(\"I am student \" + name); }\n}",
          ] },
        { id: "pe4", type: "assignment", title: "Programming exercise 4", due: "2026-11-05T23:59",
          instructions: {
            intro: "Complete Programming exercise 4 using the concepts covered in the course learning materials.",
            steps: [
              "Review the lessons on classes and objects, encapsulation, and inheritance.",
              "Complete your programming exercise and check that your work is ready for submission.",
              "Upload your assignment file (PDF, DOC, or DOCX), then select Turn in to submit your work.",
            ],
          },
          resources: ["lesson-1", "lesson-2", "lesson-3"] },
      ] },
      { id: "week8", title: "Week 8 · Assessment", dates: "Nov 09 – Nov 15, 2026", items: [
        { id: "quiz-1", type: "quiz", title: "Quiz 1: Classes and objects", due: "2026-11-09T17:00" },
      ] },
    ],
  },
  // Dates below come from the Dashboard design; everything else is a minimal placeholder.
  math008: { current: [{ id: "logic-quiz-2", type: "quiz", title: "Logic quiz 2", due: "2026-11-09T17:00" }] },
  comp021: {
    description: "Study the concepts behind programming language design and implementation: syntax and semantics, names and bindings, data types, control structures, subprograms, and the major programming paradigms.",
    announcements: [{ title: "Welcome to Principles of Programming Languages", body: "Review the course overview. The first activity on language evaluation criteria will be posted by your instructor.", date: "Nov 04, 2026" }],
  },
  geed028: { current: [{ id: "reading-reflection", type: "assignment", title: "Reading reflection", due: "2026-11-06T23:59",
    instructions: { intro: "Detailed instructions were not provided for this prototype.", steps: ["Write your reading reflection.", "Upload it as a PDF, DOC, or DOCX file, then select Turn in."] } }] },
};

// Notifications (bell). Read status is saved in localStorage.
const NOTIFICATIONS = [
  { id: "n-pe4",     meta: "NOV 04 · DEADLINE",        title: "Programming exercise 4 is due tomorrow", body: "Computer Programming 2 · Due Nov 05, 11:59 PM", href: "#/learn/comp009-34/pe4" },
  { id: "n-midterm", meta: "NOV 04 · ACADEMIC",        title: "Midterm reminders",           body: "Check your course pages for assessment schedules.", href: "#/home" },
  { id: "n-submit",  meta: "NOV 03 · LMS GUIDE",       title: "Submitting your coursework",  body: "Review the submission checklist before uploading your work.", href: "#/home" },
  { id: "n-help",    meta: "NOV 02 · STUDENT SUPPORT", title: "Need help with the LMS?",     body: "Visit the help center for account and course access support.", toast: "Help center is not part of this prototype" },
];

// Dashboard "This week" strip
const WEEK = [
  { k: "M 02", long: "MONDAY",    date: "November 2" },
  { k: "T 03", long: "TUESDAY",   date: "November 3" },
  { k: "W 04", long: "WEDNESDAY", date: "November 4", today: true },
  { k: "T 05", long: "THURSDAY",  date: "November 5", due: { t: "Programming exercise 4", c: "Computer Programming 2", at: "Due at 11:59 PM" } },
  { k: "F 06", long: "FRIDAY",    date: "November 6", due: { t: "Reading reflection", c: "The Life and Works of Rizal", at: "Due at 11:59 PM" } },
  { k: "S 07", long: "SATURDAY",  date: "November 7" },
  { k: "S 08", long: "SUNDAY",    date: "November 8" },
];

const ALLOWED_EXT = ["pdf", "doc", "docx"];
const FILE_TYPES = { pdf: "PDF document", doc: "Word document (DOC)", docx: "Word document (DOCX)" };
const MAX_MB = 25;

/* ---------- 2. STATE ---------- */
const STORE_KEY = "pup-lms-demo-v1";
const THEME_KEY = "pup-lms-theme";
function defaultState() {
  return {
    campus: null,              // "main" | "branches"
    user: null,                // display name when logged in
    enrolled: [...INITIAL_ENROLLED],
    submissions: {},           // "courseId:assignmentId" -> { status: none|attached|submitted, fileName, fileSize, fileType, submittedAt }
    comments: {},              // "courseId:assignmentId" -> [{ text, at }]
    done: {},                  // courseId -> [lesson ids marked as done]
    notifRead: [],             // ids of notifications already viewed
    last: null,                // { id, item } – most recently opened course (for "Continue learning")
  };
}
function loadState() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { saved = {}; }
  const s = Object.assign(defaultState(), saved);
  // Upgrade data saved by the previous version (single "submission" object for Programming exercise 4)
  if (saved.submission && saved.submission.status && saved.submission.status !== "none" && !(s.submissions || {})["comp009-xx:pe4"]) {
    const ext = (saved.submission.fileName.split(".").pop() || "").toLowerCase();
    s.submissions["comp009-xx:pe4"] = { status: saved.submission.status, fileName: saved.submission.fileName, fileSize: saved.submission.fileSize || 0, fileType: ext, submittedAt: "" };
  }
  delete s.submission;
  // Rename course ids saved by earlier versions (BSCS X-X / Y-Y -> BSCS 3-4 / 3-3)
  const mapId = (id) => LEGACY_IDS[id] || id;
  const known = (id) => COURSES.some((c) => c.id === id);
  const rekey = (obj) => Object.fromEntries(Object.entries(obj || {}).map(([k, v]) => { const i = k.indexOf(":"); return [i < 0 ? mapId(k) : mapId(k.slice(0, i)) + k.slice(i), v]; }));
  s.enrolled = [...new Set((s.enrolled || []).map(mapId))].filter(known);
  s.done = rekey(s.done); s.submissions = rekey(s.submissions); s.comments = rekey(s.comments);
  if (s.last) s.last.id = mapId(s.last.id);
  if (s.last && !known(s.last.id)) s.last = null;
  return s;
}
function saveState() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable: ignore */ } }
if (new URLSearchParams(location.search).has("reset")) { try { localStorage.removeItem(STORE_KEY); } catch (e) {} history.replaceState(null, "", location.pathname); }
const state = loadState();
const ui = {
  tab: "all", sortAsc: true, myQuery: "", enrollQuery: "", weekIdx: 2, carousel: 0,
  dept: "", section: "", sem: "1",                          // enrollment filters (department and section start empty)
  coTab: "overview", coCourse: null, fromEnroll: null,     // course overview
  wsCollapsed: false, wsDrawer: false,                      // workspace sidebar (desktop collapse / mobile drawer)
  sideClosed: new Set(), mainClosed: new Set(),             // collapsed section ids
  learn: null,                                              // { cid, item } currently shown in the workspace
};

/* ---------- 3. HELPERS ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = (id) => COURSES.find((c) => c.id === id);
const baseId = (id) => id.split("-")[0];
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const isEnrolled = (id) => state.enrolled.includes(id);
const isMobile = () => window.matchMedia("(max-width: 900px)").matches;

let toastTimer;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 2600);
}

/* Dates */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmtDate(d, withTime = true) {
  d = d instanceof Date ? d : new Date(d);
  let s = `${MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2, "0")}, ${d.getFullYear()}`;
  if (withTime) {
    const h = d.getHours(), ap = h >= 12 ? "PM" : "AM";
    s += ` · ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${ap}`;
  }
  return s;
}
const isPastDue = (item) => !!item.due && SIM_NOW > new Date(item.due);
function fmtSize(bytes) {
  if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + " MB";
  if (bytes >= 1024) return Math.round(bytes / 1024) + " KB";
  return bytes + " bytes";
}

/* Icons (inline SVG so they follow the text color in light and dark mode) */
const svg = (d, extra = "") => `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" ${extra}><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
const ICON = {
  lesson: svg('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'),
  assignment: svg('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11h6M9 15h4"/>'),
  quiz: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01"/>'),
  activity: svg('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
  announcements: svg('<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'class="i-check"'),
  chevron: svg('<path d="M6 9l6 6 6-6"/>', 'class="i-chev"'),
  home: svg('<path d="M3 11l9-7 9 7M5 10v10h14V10"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
};
const TYPE_LABEL = { lesson: "Lesson", assignment: "Assignment", quiz: "Assessment", activity: "Activity", announcements: "Announcements" };

/* Course content, progress and status */
const contentCache = {};
function getContent(cid) {
  const key = baseId(cid);
  if (contentCache[key]) return contentCache[key];
  const c = byId(cid), d = COURSE_CONTENT[key] || {};
  const sections = d.sections || [
    { id: "general", title: "General", items: [{ id: "announcements", type: "announcements", title: "Announcements" }] },
    { id: "current", title: "Current activities", items: d.current || [{ id: slug(c.next), type: "activity", title: c.next }] },
  ];
  return (contentCache[key] = { description: d.description || "", outcomes: d.outcomes || [], announcements: d.announcements || [], sections });
}
const allItems = (cid) => getContent(cid).sections.flatMap((s) => s.items.map((i) => Object.assign({ sectionId: s.id, sectionTitle: s.title }, i)));
const findItem = (cid, id) => allItems(cid).find((i) => i.id === id);
// Lessons and assignments count toward progress (quizzes are taken outside this prototype)
const isTracked = (item) => item.type === "lesson" || item.type === "assignment";
const trackedItems = (cid) => allItems(cid).filter(isTracked);

const subKey = (cid, aid) => cid + ":" + aid;
function subOf(cid, aid) { return Object.assign({ status: "none", fileName: "", fileSize: 0, fileType: "", submittedAt: "" }, state.submissions[subKey(cid, aid)]); }
function setSub(cid, aid, patch) { state.submissions[subKey(cid, aid)] = Object.assign(subOf(cid, aid), patch); saveState(); }

function isItemDone(cid, item) {
  if (item.type === "assignment") return subOf(cid, item.id).status === "submitted";
  return (state.done[cid] || []).includes(item.id);
}
// progress = earlier progress + the share of tracked items completed in the workspace
function courseProgress(cid) {
  const c = byId(cid), items = trackedItems(cid);
  if (!items.length) return c.progress;
  const done = items.filter((i) => isItemDone(cid, i)).length;
  return Math.round(c.progress + (100 - c.progress) * (done / items.length));
}
function courseStatus(cid) {
  const p = courseProgress(cid);
  return p >= 100 ? "completed" : p <= 0 ? "notstarted" : "progress";
}
const STATUS_LABEL = { notstarted: "Not started", progress: "In progress", completed: "Completed" };
const statusPill = (st) => `<span class="pill pill--${st}">${st === "completed" ? ICON.check : ""}${STATUS_LABEL[st]}</span>`;
// The next thing to work on: first unfinished lesson/assignment, else the first activity
function nextItem(cid) {
  const open = trackedItems(cid).find((i) => !isItemDone(cid, i));
  if (open) return open;
  if (trackedItems(cid).length) return null; // everything done
  return allItems(cid).find((i) => i.sectionId !== "general") || null;
}
const resumeHref = (cid) => { const n = nextItem(cid); return `#/learn/${cid}${n ? "/" + n.id : ""}`; };
const actionLabel = (st) => (st === "notstarted" ? "Start" : st === "completed" ? "Review" : "Resume");

function assignStatus(cid, item) {
  const s = subOf(cid, item.id), late = isPastDue(item);
  if (s.status === "submitted") return { key: "submitted", label: "Submitted" };
  if (s.status === "attached") return { key: "draft", label: late ? "Draft · Overdue" : "Draft · File attached" };
  return late ? { key: "overdue", label: "Overdue" } : { key: "assigned", label: "Assigned" };
}
function itemMeta(cid, item) {
  if (item.type === "announcements") { const n = getContent(cid).announcements.length; return `${n} post${n === 1 ? "" : "s"}`; }
  if (item.type === "lesson") return `Lesson · Posted ${item.date}`;
  if (item.due) return `${TYPE_LABEL[item.type]} · Due ${fmtDate(item.due)}`;
  return `${TYPE_LABEL[item.type]} · Details to follow`;
}

/* Theme (light / dark) */
const themeMQ = window.matchMedia("(prefers-color-scheme: dark)");
function savedTheme() { try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; } }
function setTheme(mode) { // "light" | "dark" | "system"
  try { if (mode === "system") localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, mode); } catch (e) {}
  applyTheme();
}
function applyTheme() {
  const t = savedTheme();
  const dark = t ? t === "dark" : themeMQ.matches;
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  $$(".menu__theme").forEach((b) => { b.setAttribute("aria-checked", dark); $(".theme-icon", b).innerHTML = dark ? ICON.moon : ICON.sun; });
  $$(".theme-toggle").forEach((b) => { b.innerHTML = dark ? ICON.sun : ICON.moon; b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode"); b.title = b.getAttribute("aria-label"); });
  const fab = $("#theme-fab");
  $(".theme-icon", fab).innerHTML = dark ? ICON.sun : ICON.moon;
  fab.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  fab.title = fab.getAttribute("aria-label");
}
themeMQ.addEventListener ? themeMQ.addEventListener("change", () => { if (!savedTheme()) applyTheme(); }) : null;

/* Modal dialog (confirmations, profile, settings) */
let modalReturnFocus = null;
function openModal({ title, body, actions }) {
  closeMenus();
  $("#modal-title").textContent = title;
  $("#modal-body").innerHTML = body;
  const box = $("#modal-actions"); box.innerHTML = "";
  actions.forEach((a) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn " + (a.cls || "btn--soft"); b.textContent = a.label;
    b.addEventListener("click", () => { if (a.onClick && a.onClick() === false) return; closeModal(); });
    box.appendChild(b);
  });
  modalReturnFocus = document.activeElement;
  $("#modal").hidden = false;
  document.body.classList.add("modal-open");
  // Destructive dialogs focus Cancel, so pressing Enter never confirms by accident
  (box.querySelector(".btn--danger") ? box.firstElementChild : box.querySelector(".btn--primary") || box.lastElementChild).focus();
}
function closeModal() {
  if ($("#modal").hidden) return;
  $("#modal").hidden = true;
  document.body.classList.remove("modal-open");
  if (modalReturnFocus && document.contains(modalReturnFocus)) modalReturnFocus.focus();
}

/* ---------- 4. ROUTER ---------- */
// Routes: #/  #/landing  #/login  #/home  #/dashboard  #/courses  #/enroll
//         #/enroll/:id  #/course/:id (overview)  #/learn/:id[/:itemId] (workspace)
const PROTECTED = ["home", "dashboard", "courses", "enroll", "course", "learn"];
function parseRoute() {
  const parts = (location.hash.replace(/^#\/?/, "") || "").split("/").filter(Boolean);
  return { name: parts[0] || "campus", id: parts[1], sub: parts[2] };
}
function go(hash) { if (location.hash === hash) router(); else location.hash = hash; }
function redirect(hash) { history.replaceState(null, "", hash); return parseRoute(); }

function router() {
  let r = parseRoute();
  // guards: keep the journey in order
  const asked = location.hash;
  if (r.name !== "campus" && !state.campus) r = { name: "campus" };
  else if (PROTECTED.includes(r.name) && !state.user) r = { name: "login" };
  if (r.name === "campus" && asked && asked !== "#/") history.replaceState(null, "", "#/");
  else if (r.name === "login" && asked !== "#/login") history.replaceState(null, "", "#/login");
  if (r.id && LEGACY_IDS[r.id]) r = redirect(location.hash.replace(r.id, LEGACY_IDS[r.id]));
  if (r.name === "enroll" && r.id && !byId(r.id)) r = { name: "enroll" };
  // old link format: #/course/:id/assignment -> workspace assignment page
  if (r.name === "course" && r.sub === "assignment") r = redirect(`#/learn/${r.id}/pe4`);
  if ((r.name === "course" || r.name === "learn") && (!r.id || !byId(r.id))) r = redirect("#/courses");
  // a course can be opened only after enrolling (enrollment key)
  if ((r.name === "course" || r.name === "learn") && !isEnrolled(r.id)) r = byId(r.id).hidden ? redirect("#/courses") : redirect(`#/enroll/${r.id}`);
  if (r.name === "learn" && r.sub && !findItem(r.id, r.sub)) r = redirect(`#/learn/${r.id}`);

  const screenId = r.name === "enroll" ? (r.id ? "enrollment" : "enroll") : r.name;
  const screen = $("#screen-" + screenId) || $("#screen-campus");

  $$(".screen").forEach((s) => (s.hidden = s !== screen));
  const isApp = screen.classList.contains("screen--app");
  const variant = screen.dataset.variant || "a";
  const header = $("#app-header"), footer = $("#app-footer");
  header.hidden = footer.hidden = !isApp;
  $("#theme-fab").hidden = isApp || screenId === "landing"; // app: ☰ menu · landing: header button
  document.body.prepend(header); // header always sits above the screen
  if (isApp) {
    screen.before(header);
    header.classList.toggle("is-variant-b", variant === "b");
    footer.classList.toggle("is-variant-b", variant === "b");
    $("#hdr-sub").textContent = variant === "a" ? "Learning Management System" : "Main Campus · Learning Management System";
    $("#ft-left").innerHTML = variant === "a" ? 'PUP Learning Management System &nbsp;|&nbsp; Main Campus' : "PUP Main Campus · Learning Management System";
    $("#ft-right").innerHTML = variant === "a"
      ? '<a href="#" data-toast="Help center is not part of this prototype">Help center</a><a href="#" data-toast="Accessibility page is not part of this prototype">Accessibility</a><a href="#" data-toast="Privacy page is not part of this prototype">Privacy</a>'
      : '<a href="#" data-toast="Help is not part of this prototype">Help</a>';
    screen.after(footer);
    $$("[data-nav]", header).forEach((a) => { const on = a.dataset.nav === screen.dataset.nav; a.classList.toggle("is-active", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    const name = state.user || "Student account";
    $("#account-label").textContent = name;
    $("#menu-avatar").textContent = name.charAt(0).toUpperCase();
    renderNotifBadge();
  }
  closeMenus();
  closeModal();
  if (screenId !== "course" && screenId !== "enrollment") ui.fromEnroll = null;
  ui.wsDrawer = false;

  const renderers = { landing: renderLanding, home: renderHome, dashboard: renderDashboard, courses: renderMyCourses,
                      enroll: renderEnroll, enrollment: () => renderEnrollment(r.id), course: () => renderCourse(r.id), learn: () => renderLearn(r.id, r.sub) };
  (renderers[screenId] || (() => {}))();
  $$("[data-stepper]", screen).forEach(renderStepper);

  if (screenId !== "learn") document.title = screen.dataset.title || "PUP LMS";
  window.scrollTo(0, 0);
  const h1 = $("h1", screen); if (h1) h1.focus({ preventScroll: true });
}

// Re-draw the current screen in place (keeps scroll position), e.g. after Mark as done.
function rerender() {
  const r = parseRoute();
  if (r.name === "learn") renderLearn(r.id, r.sub);
  else if (r.name === "course") renderCourse(r.id);
  else if (r.name === "courses") renderMyCourses();
  else if (r.name === "home") renderHome();
}

/* ---------- 5. SCREENS ---------- */

/* 02 · Landing / carousel */
function renderLanding() {
  const slides = $$(".carousel__slide");
  const dots = $(".carousel__dots");
  if (!dots.children.length) {
    slides.forEach((_, i) => {
      const b = document.createElement("button");
      b.className = "carousel__dot"; b.setAttribute("aria-label", "Go to slide " + (i + 1));
      b.addEventListener("click", () => setSlide(i)); dots.appendChild(b);
    });
  }
  setSlide(ui.carousel);
}
function setSlide(i) {
  const n = $$(".carousel__slide").length;
  ui.carousel = (i + n) % n;
  $(".carousel__track").style.transform = `translateX(-${ui.carousel * 100}%)`;
  $$(".carousel__dot").forEach((d, k) => { d.classList.toggle("is-active", k === ui.carousel); d.setAttribute("aria-current", k === ui.carousel); });
}

/* 04 · Home – welcome, continue learning, announcements, support */
function renderHome() {
  const box = $("#home-resume");
  if (!state.enrolled.length) {
    box.innerHTML = `<div class="resume__text"><p class="eyebrow">CONTINUE LEARNING</p><h2 id="resume-title">You are not enrolled in a course yet</h2><p class="muted">Find your subjects in the course catalog and enter the enrollment key from your instructor.</p></div>
      <div class="resume__actions"><a class="btn btn--primary btn--lg" href="#/enroll">Enroll in a course</a></div>`;
    return;
  }
  const cid = state.last && isEnrolled(state.last.id) ? state.last.id
    : (state.enrolled.find((id) => courseStatus(id) === "progress") || state.enrolled[0]);
  const c = byId(cid), pct = courseProgress(cid), st = courseStatus(cid), nx = nextItem(cid);
  box.innerHTML = `
    <div class="resume__text">
      <p class="eyebrow">CONTINUE LEARNING</p>
      <h2 id="resume-title">${esc(c.name)}</h2>
      <p class="muted">${esc(c.code)} · ${esc(c.section)} · ${SEMESTER}</p>
      <div class="resume__progress"><div class="bar"><i style="--p:${pct}%"></i></div><span>${pct}% complete</span></div>
      <p class="resume__next">${nx ? `Up next: <strong>${esc(nx.title)}</strong> · ${TYPE_LABEL[nx.type]}` : "All lessons and assignments are complete."}</p>
    </div>
    <div class="resume__actions">
      <a class="btn btn--primary btn--lg" href="${resumeHref(cid)}">${st === "notstarted" ? "Start course" : st === "completed" ? "Review course" : "Continue course"}</a>
      <a class="link-strong" href="#/courses">View all my courses</a>
    </div>`;
}

/* 05 · Dashboard */
function renderDashboard() {
  $("#stat-enrolled").textContent = state.enrolled.length;
  const avg = state.enrolled.length ? Math.round(state.enrolled.reduce((sum, id) => sum + courseProgress(id), 0) / state.enrolled.length) : 0;
  $("#stat-overall").textContent = avg + "%";
  // Recently accessed: last opened course first, then the rest in enrollment order
  const recent = [...new Set([state.last && state.last.id, "comp009-34", "math008-34", ...state.enrolled].filter((id) => id && isEnrolled(id)))].slice(0, 2);
  $("#dash-recent").innerHTML = recent.map((id) => {
    const c = byId(id), p = courseProgress(id);
    return `<div><strong>${esc(c.name)}</strong><br /><span class="muted">${esc(c.code)} · ${p}% complete</span></div>
      <div class="bar recent__bar"><i style="--p:${p}%"></i></div>
      <a class="btn btn--primary btn--sm" href="${resumeHref(id)}">Open</a>`;
  }).join("") || '<p class="muted">No courses yet.</p>';
  const week = $("#week");
  week.innerHTML = WEEK.map((d, i) => `<button class="week__day${i === ui.weekIdx ? " is-active" : ""}" role="tab" aria-selected="${i === ui.weekIdx}" data-day="${i}">${d.k}</button>`).join("");
  renderDay();
}
function renderDay() {
  const d = WEEK[ui.weekIdx];
  const label = d.today ? `TODAY · ${d.long}` : `${d.long} · ${d.date.toUpperCase()}`;
  $("#day-panel").innerHTML = d.due
    ? `<p class="eyebrow eyebrow--muted">${label}</p><h3>${esc(d.due.t)}</h3><p>${esc(d.due.c)}<br />${esc(d.due.at)}</p>`
    : `<p class="eyebrow eyebrow--muted">${label}</p><h3>No deadlines ${d.today ? "today" : "this day"}</h3><p>Use this time to prepare for your next submissions.</p>`;
}

/* 06 · My courses – spacious list */
function renderMyCourses() {
  const mine = COURSES.filter((c) => isEnrolled(c.id));
  const groups = { all: mine, progress: [], notstarted: [], completed: [] };
  mine.forEach((c) => groups[courseStatus(c.id)].push(c));
  Object.keys(groups).forEach((k) => ($(`[data-count="${k}"]`).textContent = groups[k].length));
  $$(".tab[data-tab]").forEach((t) => { const on = t.dataset.tab === ui.tab; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", on); });
  $("#sort-btn").textContent = `Sort: Course name ${ui.sortAsc ? "A–Z" : "Z–A"}`;

  let list = groups[ui.tab] || mine;
  const q = ui.myQuery.trim().toLowerCase();
  if (q) list = list.filter((c) => (c.name + " " + c.code).toLowerCase().includes(q));
  list = [...list].sort((a, b) => (a.name.localeCompare(b.name) || a.section.localeCompare(b.section)) * (ui.sortAsc ? 1 : -1));

  $("#my-courses-grid").innerHTML = list.map((c) => {
    const pct = courseProgress(c.id), st = courseStatus(c.id), nx = nextItem(c.id);
    const nextHtml = nx
      ? `<p class="crow__label">${st === "notstarted" ? "Start with" : "Up next"}</p>
         <p class="crow__act"><span class="type-ico type-ico--${nx.type}">${ICON[nx.type]}</span>${esc(nx.title)}</p>
         <p class="crow__actmeta">${esc(itemMeta(c.id, nx))}</p>`
      : `<p class="crow__label">All done</p><p class="crow__act crow__act--ok">${ICON.check}All lessons and assignments complete</p>`;
    return `
    <li class="card crow">
      <div class="crow__main">
        <div class="crow__top">
          <p class="crow__meta">${esc(c.code)} · ${esc(c.section)} · ${SEMESTER}</p>
          <div class="dropdown dropdown--right crow__menu">
            <button class="icon-btn icon-btn--sm" type="button" aria-haspopup="true" aria-expanded="false" data-action="toggle-dropdown" aria-label="More options for ${esc(c.name)} (${esc(c.section)})">
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="19" r="1.8" fill="currentColor"/></svg>
            </button>
            <ul class="dropdown__menu" hidden>
              <li><a href="#/course/${c.id}">Course overview</a></li>
              <li><button type="button" class="menu__danger" data-action="unenroll" data-course="${c.id}">Unenroll from course</button></li>
            </ul>
          </div>
        </div>
        <h2 class="crow__title"><a href="#/course/${c.id}">${esc(c.name)}</a></h2>
        <div class="crow__status">${statusPill(st)}<span class="crow__pct">${pct}% complete</span></div>
        <div class="bar" role="progressbar" aria-label="${esc(c.name)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="--p:${pct}%"></i></div>
      </div>
      <div class="crow__next">
        <div class="crow__nexttext">${nextHtml}</div>
        <div class="crow__btns">
          <a class="btn btn--primary" href="${resumeHref(c.id)}">${actionLabel(st)}</a>
          <a class="link-btn" href="#/course/${c.id}">Course overview</a>
        </div>
      </div>
    </li>`;
  }).join("");
  $("#my-empty").hidden = list.length > 0;
  $("#my-empty").textContent = q ? "No courses match your search." : "No courses in this list yet.";
  $("#my-showing").textContent = `Showing ${list.length} of ${mine.length} enrolled courses`;
}

/* 07 · All courses (enroll step 1)
   Courses appear only after Department + Section are chosen (A.Y. and Semester default to the current term). */
function renderEnroll() {
  const dept = DEPARTMENTS[ui.dept];
  // Sync the filter controls with the current choice
  $("#f-college").value = ui.dept;
  $("#f-sem").value = ui.sem;
  const secSel = $("#f-section");
  if (dept && dept.sections) {
    secSel.innerHTML = '<option value="">Select section</option>' + dept.sections.map((x) => `<option value="${x}">${x}${x === PRIMARY_SECTION ? " · yours" : ""}</option>`).join("");
    secSel.disabled = false;
    secSel.value = ui.section;
  } else {
    secSel.innerHTML = `<option value="">${dept ? "Not available" : "Select department first"}</option>`;
    secSel.disabled = true;
  }
  $$(".filters .select").forEach((sel) => sel.classList.toggle("is-placeholder", !sel.value));

  // Decide whether to show a guidance message or the course results
  let msg = null;
  if (!dept) msg = { icon: "info", title: "Select your department and section", text: "Choose your department, then your section, to see the courses open for enrollment. Academic year and semester are already set to the current term." };
  else if (dept.example) msg = { icon: "demo", title: "Information Technology (BSIT) is an example only", text: "The BSIT course catalog is not implemented in this prototype. Select Computer Science (BSCS) to try course enrollment." };
  else if (ui.sem !== "1") msg = { icon: "info", title: "2nd Semester enrollment is not open yet", text: "Courses for the 2nd Semester of A.Y. 2026–2027 will be listed when enrollment opens. Select 1st Semester to see current courses." };
  else if (!ui.section) msg = { icon: "info", title: "Select your section", text: `Choose ${dept.sections.join(" or ")} to see the courses offered to that section.` };

  const box = $("#enroll-msg");
  box.hidden = !msg;
  if (msg) box.innerHTML = `<span class="catalog-msg__icon catalog-msg__icon--${msg.icon}" aria-hidden="true">${msg.icon === "demo" ? "!" : "i"}</span><div><h2>${msg.title}</h2><p>${msg.text}</p></div>`;
  $("#enroll-results").hidden = !!msg;
  if (msg) { $("#enroll-grid").innerHTML = ""; return; }

  const q = ui.enrollQuery.trim().toLowerCase();
  const list = COURSES.filter((c) => c.section === ui.section)
    .filter((c) => !q || (c.name + " " + c.code).toLowerCase().includes(q))
    .sort((a, b) => isEnrolled(a.id) - isEnrolled(b.id)); // courses you can still enroll in are listed first
  const notYet = list.filter((c) => !isEnrolled(c.id)).length;
  $("#enroll-count").textContent = `${list.length} course${list.length === 1 ? "" : "s"} found` + (list.length ? ` · ${notYet ? notYet + " not enrolled" : "all enrolled"}` : "");
  $("#enroll-term").textContent = `${ui.section} · ${SEMESTER} · ${ACAD_YEAR}`;
  $("#enroll-grid").innerHTML = list.map((c) => `
    <article class="card ccard">
      <div class="ccard__code">${esc(c.code)}${isEnrolled(c.id) ? '<span class="ccard__enrolled">✓ Enrolled</span>' : '<span class="ccard__notenrolled">Not enrolled</span>'}</div>
      <div class="ccard__body">
        <h3>${esc(c.name)}</h3>
        <p class="ccard__college">${COLLEGE}</p>
        <div class="ccard__meta"><span>Semester: 1st</span><span>Section: ${esc(c.section)}</span></div>
        ${isEnrolled(c.id) ? `<a class="btn btn--outline" href="#/course/${c.id}">Open course</a>` : `<a class="btn btn--primary" href="#/enroll/${c.id}" aria-label="Enroll in ${esc(c.name)} (${esc(c.section)})">Enroll</a>`}
      </div>
    </article>`).join("");
  $("#enroll-empty").hidden = list.length > 0;
}

/* 08 · Course enrollment (step 2) */
function renderEnrollment(id) {
  const c = byId(id);
  $("#en-name").textContent = c.name;
  $("#en-code").textContent = c.code;
  $("#en-section").textContent = c.section;
  $("#en-foot").textContent = `Selected course: ${c.code} · ${c.section} · ${ACAD_YEAR}`;
  $("#en-key").value = ""; $("#key-error").hidden = true;
  $("#key-form").dataset.course = id;
  const enrolled = isEnrolled(id);
  $("#en-status").outerHTML = `<span class="pill ${enrolled ? "pill--completed" : "pill--notstarted"}" id="en-status">${enrolled ? "✓ Enrolled" : "Not enrolled"}</span>`;
  $("#key-form").hidden = enrolled;
  $("#en-already").hidden = !enrolled;
  $("#en-open").href = `#/course/${id}`;
}

/* Section list shared by the course workspace and the overview "Course content" tab */
function sectionListHTML(cid, loc) {
  return getContent(cid).sections.map((s) => {
    const open = !ui.mainClosed.has(s.id);
    const tracked = s.items.filter(isTracked), doneN = tracked.filter((i) => isItemDone(cid, i)).length;
    return `
    <section class="wsec card">
      <button class="wsec__head" type="button" aria-expanded="${open}" data-action="main-sec" data-sec="${s.id}">
        ${ICON.chevron}
        <span class="wsec__title"><span class="wsec__name">${esc(s.title)}</span>${s.dates ? `<span class="wsec__dates">${esc(s.dates)}</span>` : ""}</span>
        ${tracked.length ? `<span class="wsec__count${doneN === tracked.length ? " is-done" : ""}">${doneN}/${tracked.length} done</span>` : ""}
      </button>
      <ul class="wsec__items"${open ? "" : " hidden"}>${s.items.map((i) => itemRowHTML(cid, i, loc)).join("")}</ul>
    </section>`;
  }).join("");
}
function itemRowHTML(cid, i, loc) {
  const done = isItemDone(cid, i);
  let status = "";
  if (i.type === "lesson") status = doneButton(cid, i, loc, false);
  else if (i.type === "assignment") { const a = assignStatus(cid, i); status = `<span class="pill pill--${a.key}">${a.key === "submitted" ? ICON.check : ""}${a.label}</span>`; }
  return `
    <li class="witem${done ? " is-done" : ""}">
      <span class="type-ico type-ico--${i.type}">${ICON[i.type]}</span>
      <a class="witem__link" href="#/learn/${cid}/${i.id}"><strong>${esc(i.title)}</strong><span class="witem__meta">${esc(itemMeta(cid, i))}</span></a>
      <div class="witem__status">${status}</div>
    </li>`;
}
function doneButton(cid, item, loc, large) {
  const done = isItemDone(cid, item);
  return `<button class="done-btn${done ? " is-done" : ""}${large ? " done-btn--lg" : ""}" type="button" data-action="toggle-done" data-course="${cid}" data-item="${item.id}" data-loc="${loc}" aria-pressed="${done}" title="${done ? "Select to mark as not done" : "Mark this lesson as done"}">${ICON.check}<span>${done ? "Done" : "Mark as done"}</span></button>`;
}

/* 09 · Course overview */
function renderCourse(id) {
  const c = byId(id), content = getContent(id);
  if (ui.coCourse !== id) { ui.coCourse = id; ui.coTab = "overview"; }
  const pct = courseProgress(id), st = courseStatus(id), items = allItems(id);
  $("#co-stepper").hidden = ui.fromEnroll !== id; // stepper only right after enrolling
  $("#co-title").textContent = c.name;
  $("#co-sub").textContent = `${c.code} · ${c.section} · ${SEMESTER} · ${ACAD_YEAR}`;
  $("#co-desc").textContent = content.description || "Course description not provided.";
  $("#co-status").outerHTML = statusPill(st).replace('class="pill', 'id="co-status" class="pill');
  const go = $("#co-go");
  go.href = resumeHref(id);
  go.textContent = st === "notstarted" ? "Start course" : st === "completed" ? "Go to course" : "Resume course";
  $("#co-progress").textContent = pct + "%";
  $("#co-bar").style.setProperty("--p", pct + "%");
  const weeks = content.sections.filter((s) => s.id !== "general").length;
  $("#co-modules").textContent = `${weeks} module${weeks === 1 ? "" : "s"}`;
  $("#co-items").textContent = `${items.length} item${items.length === 1 ? "" : "s"} · ${trackedItems(id).length} to complete`;
  document.title = `${c.name} · Course overview · PUP LMS`;
  renderCourseTab(id);
}
function renderCourseTab(id) {
  const c = byId(id), content = getContent(id), nx = nextItem(id);
  $$("[data-cotab]").forEach((t) => { const on = t.dataset.cotab === ui.coTab; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
  $("#co-tabpanel").setAttribute("aria-labelledby", "cot-" + ui.coTab);
  let html = "";
  if (ui.coTab === "overview") {
    html = `
      <div class="co-grid">
        <section class="card panel">
          <h2>Up next</h2>
          ${nx ? `<a class="co-next co-next--first" href="#/learn/${id}/${nx.id}"><span class="type-ico type-ico--${nx.type}">${ICON[nx.type]}</span><span><strong>${esc(nx.title)}</strong><span class="muted-sm">${esc(itemMeta(id, nx))}</span></span></a>`
               : `<p class="ok-text co-next--first">${ICON.check} You have completed all lessons and assignments in this course.</p>`}
          <h3 class="co-subhead">How this course is organized</h3>
          <ul class="co-modules">${content.sections.map((s) => {
            const t = s.items.filter(isTracked), d = t.filter((i) => isItemDone(id, i)).length;
            return `<li><span><strong>${esc(s.title)}</strong><span class="muted-sm">${s.items.length} item${s.items.length === 1 ? "" : "s"}${s.dates ? " · " + esc(s.dates) : ""}</span></span>${t.length ? `<span class="wsec__count${d === t.length ? " is-done" : ""}">${d}/${t.length} done</span>` : ""}</li>`;
          }).join("")}</ul>
          <button class="link-btn co-viewall" type="button" data-cotab="content">View all course content →</button>
        </section>
        <section class="card panel">
          <h2>Course details</h2>
          <dl class="dl">
            <div><dt>Course code</dt><dd>${esc(c.code)}</dd></div>
            <div><dt>Section</dt><dd>${esc(c.section)}</dd></div>
            <div><dt>Semester</dt><dd>${SEMESTER}, ${ACAD_YEAR}</dd></div>
            <div><dt>College</dt><dd>${COLLEGE}</dd></div>
            <div><dt>Instructor</dt><dd>Course instructor <span class="muted">(details not provided)</span></dd></div>
          </dl>
        </section>
      </div>`;
  } else if (ui.coTab === "outcomes") {
    html = `<section class="card panel"><h2>What you will learn</h2>${content.outcomes.length
      ? `<ul class="outcomes">${content.outcomes.map((o) => `<li>${ICON.check}<span>${esc(o)}</span></li>`).join("")}</ul>`
      : '<p class="empty-sm">Learning outcomes have not been posted for this course yet.</p>'}</section>`;
  } else if (ui.coTab === "content") {
    html = `<div class="co-content-head"><p class="muted">Select an item to open it in the course workspace.</p>${toggleAllButton(id)}</div>${sectionListHTML(id, "overview")}`;
  } else {
    html = `<section class="card panel">${announcementsHTML(id)}</section>`;
  }
  $("#co-tabpanel").innerHTML = html;
}
function announcementsHTML(id) {
  const list = getContent(id).announcements;
  return list.length ? list.map((a) => `
    <article class="ann"><h3>${esc(a.title)}</h3><p class="when">Posted ${esc(a.date)}</p><p class="body">${esc(a.body)}</p></article>`).join("")
    : '<p class="empty-sm">No announcements yet.</p>';
}
function toggleAllButton(cid) {
  const anyOpen = getContent(cid).sections.some((s) => !ui.mainClosed.has(s.id));
  return `<button class="link-btn" type="button" data-action="main-toggle-all" data-course="${cid}">${anyOpen ? "Collapse all" : "Expand all"}</button>`;
}

/* Stepper used by screens 07–09 */
function renderStepper(el) {
  const k = el.dataset.stepper;
  const steps = [
    ["Select course", { "enroll-1": "All courses · Current step", "enroll-2": "All courses", "enroll-3": "All courses" }[k]],
    ["Enter enrollment key", { "enroll-1": "Enter your enrollment key", "enroll-2": "Current step", "enroll-3": "Correct key accepted" }[k]],
    ["Access course", { "enroll-1": "Course overview", "enroll-2": "Course overview", "enroll-3": "Course overview · Current step" }[k]],
  ];
  const cur = Number(k.slice(-1)) - 1;
  el.classList.add("stepper");
  el.innerHTML = steps.map((s, i) => {
    const cls = "step" + (i === cur ? " is-current" : i < cur ? " is-done" : "");
    const inner = `<span><b>${i + 1} &nbsp;${s[0]}</b><small>${s[1]}</small></span><span class="step__arrow" aria-hidden="true">→</span>`;
    return i === 0 && cur > 0 ? `<a class="${cls}" href="#/enroll">${inner}</a>` : `<div class="${cls}"${i === cur ? ' aria-current="step"' : ""}>${inner}</div>`;
  }).join("");
}

/* Course workspace (classroom) */
function renderLearn(cid, itemId) {
  const c = byId(cid), content = getContent(cid), item = itemId ? findItem(cid, itemId) : null;
  ui.learn = { cid, item: itemId || "" };
  state.last = { id: cid, item: itemId || "" }; saveState();

  const pct = courseProgress(cid);
  $("#ws-pct").textContent = pct + "%";
  $("#ws-bar").style.setProperty("--p", pct + "%");
  $("#ws-course").innerHTML = `<a href="#/course/${cid}">${esc(c.code)} · ${esc(c.name)}</a><span> · ${esc(c.section)} · ${SEMESTER}</span>`;
  $("#ws-crumbs").innerHTML = `<a href="#/courses">My courses</a> / <a href="#/learn/${cid}">${esc(c.name)}</a>${item ? " / " + esc(item.title) : ""}`;
  $("#ws-title").textContent = item ? item.title : c.name;
  document.title = `${item ? item.title + " · " : ""}${c.name} · PUP LMS`;

  // Sidebar
  $("#ws-nav").innerHTML = `
    <a class="snav__home${item ? "" : " is-active"}" href="#/learn/${cid}"${item ? "" : ' aria-current="page"'}>${ICON.home}<span>Course home</span></a>
    ${content.sections.map((s) => {
      const open = !ui.sideClosed.has(s.id);
      return `<div class="snav__sec">
        <button class="snav__head" type="button" aria-expanded="${open}" data-action="side-sec" data-sec="${s.id}">${ICON.chevron}<span>${esc(s.title)}</span></button>
        <ul class="snav__items"${open ? "" : " hidden"}>${s.items.map((i) => {
          const active = item && item.id === i.id, done = isItemDone(cid, i);
          const draft = i.type === "assignment" && subOf(cid, i.id).status === "attached";
          const mark = isTracked(i) ? `<span class="snav__mark${done ? " is-done" : draft ? " is-draft" : ""}" aria-label="${done ? "Completed" : draft ? "Draft" : "Not completed"}" role="img">${done ? ICON.check : ""}</span>` : "";
          return `<li><a class="snav__item${active ? " is-active" : ""}" href="#/learn/${cid}/${i.id}"${active ? ' aria-current="page"' : ""}><span class="type-ico type-ico--${i.type}">${ICON[i.type]}</span><span class="snav__text">${esc(i.title)}</span>${mark}</a></li>`;
        }).join("")}</ul></div>`;
    }).join("")}`;

  // Main area
  const isAssign = item && item.type === "assignment";
  $("#ws-assignment").hidden = !isAssign;
  $("#ws-view").hidden = isAssign;
  if (isAssign) { asCtx = { cid, item }; renderAssignment(); }
  else $("#ws-view").innerHTML = item ? itemViewHTML(cid, item) : courseHomeHTML(cid);

  // Previous / next
  const list = allItems(cid), idx = item ? list.findIndex((i) => i.id === item.id) : -1;
  const prev = idx > 0 ? list[idx - 1] : null, next = idx === -1 ? list[0] : list[idx + 1];
  $("#ws-pager").innerHTML = (prev ? `<a class="pager__btn" href="#/learn/${cid}/${prev.id}"><span>← Previous</span><strong>${esc(prev.title)}</strong></a>` : (item ? `<a class="pager__btn" href="#/learn/${cid}"><span>← Back to</span><strong>Course home</strong></a>` : "<span></span>"))
    + (next ? `<a class="pager__btn pager__btn--next" href="#/learn/${cid}/${next.id}"><span>Next →</span><strong>${esc(next.title)}</strong></a>` : "");
  applyWsLayout();
}
function courseHomeHTML(cid) {
  const nx = nextItem(cid);
  return `
    <div class="ws-home__top">
      ${nx ? `<a class="co-next co-next--inline" href="#/learn/${cid}/${nx.id}"><span class="type-ico type-ico--${nx.type}">${ICON[nx.type]}</span><span><span class="muted-sm">Up next</span><strong>${esc(nx.title)}</strong></span></a>` : `<p class="ok-text">${ICON.check} All lessons and assignments complete</p>`}
      ${toggleAllButton(cid)}
    </div>
    ${sectionListHTML(cid, "main")}`;
}
function itemViewHTML(cid, item) {
  const where = `<span class="type-tag type-tag--${item.type}">${ICON[item.type]}${TYPE_LABEL[item.type]}</span><span class="muted">${esc(item.sectionTitle)}</span>`;
  if (item.type === "announcements") {
    return `<p class="item-meta">${where}</p><section class="card panel">${announcementsHTML(cid)}</section>`;
  }
  if (item.type === "lesson") {
    const body = (item.body || []).map((b) => Array.isArray(b) ? `<ul class="bullets">${b.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`
      : b.includes("\n") ? `<pre class="code"><code>${esc(b)}</code></pre>` : `<p>${esc(b)}</p>`).join("");
    const done = isItemDone(cid, item);
    return `
      <p class="item-meta">${where}<span class="muted">Posted ${esc(item.date)}</span></p>
      <article class="card panel lesson-body">${body || "<p>Lesson content is not available yet.</p>"}<p class="note">Sample lesson content for this prototype.</p></article>
      <div class="card done-bar${done ? " is-done" : ""}">
        <div><strong>${done ? "Lesson completed" : "Finished this lesson?"}</strong><p class="muted">${done ? "Your course progress has been updated. Select Done again to undo." : "Mark it as done to update your course progress."}</p></div>
        ${doneButton(cid, item, "item", true)}
      </div>`;
  }
  if (item.type === "quiz") {
    const late = isPastDue(item);
    return `<p class="item-meta">${where}</p>
      <section class="card panel info-card">
        <p class="due">Due ${fmtDate(item.due)}</p>
        <p>${late ? "This assessment is closed." : "This assessment opens on its scheduled date. Prepare by reviewing the lessons in this course."}</p>
        <p class="note">Taking quizzes is not part of this prototype.</p>
      </section>`;
  }
  return `<p class="item-meta">${where}</p>
    <section class="card panel info-card">
      ${item.due ? `<p class="due">Due ${fmtDate(item.due)}</p>` : ""}
      <p>Details for this activity will be posted by your instructor.</p>
      <p class="note">Activity details are not part of this prototype.</p>
    </section>`;
}
function applyWsLayout() {
  const ws = $("#ws"), btn = $(".ws__toggle"), mobile = isMobile();
  ws.classList.toggle("is-collapsed", !mobile && ui.wsCollapsed);
  ws.classList.toggle("is-drawer-open", mobile && ui.wsDrawer);
  const open = mobile ? ui.wsDrawer : !ui.wsCollapsed;
  btn.setAttribute("aria-expanded", open);
  $("#ws-toggle-label").textContent = mobile ? "Course contents" : open ? "Hide contents" : "Show contents";
  document.body.classList.toggle("drawer-open", mobile && ui.wsDrawer);
}

/* 10–12 · Assignment details + submission (inside the workspace) */
let asCtx = null;        // { cid, item } for the assignment on screen
let pickedFile = null;   // the real File object (not saved)
function renderAssignment() {
  const { cid, item } = asCtx, s = subOf(cid, item.id), st = assignStatus(cid, item), late = isPastDue(item);
  const panel = $("#submit-panel");
  panel.dataset.state = s.status;
  $("#as-due").textContent = item.due ? `Due ${fmtDate(item.due)}` : "No due date";
  [$("#sub-status"), $("#as-pill")].forEach((el) => { el.textContent = st.label; el.className = (el.id === "as-pill" ? "pill pill--" : "status status--") + st.key; });
  const ins = item.instructions || { intro: "Instructions not provided.", steps: [] };
  $("#as-instr").innerHTML = `<p>${esc(ins.intro)}</p>${ins.steps.length ? `<ol class="instr">${ins.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}`;
  const res = (item.resources || []).map((rid) => findItem(cid, rid)).filter(Boolean);
  $("#as-res").innerHTML = res.length ? res.map((r) => `<li><a href="#/learn/${cid}/${r.id}"><span class="type-ico type-ico--${r.type}">${ICON[r.type]}</span>${esc(r.title)}</a></li>`).join("") : '<li class="muted">No attachments.</li>';

  const ext = (s.fileType || "").toUpperCase(), meta = `${FILE_TYPES[s.fileType] || "File"}${s.fileSize ? " · " + fmtSize(s.fileSize) : ""}`;
  $("#file-name").textContent = $("#done-file").textContent = s.fileName || "";
  $("#file-name").title = $("#done-file").title = s.fileName || "";
  $("#file-ext").textContent = $("#done-ext").textContent = ext || "FILE";
  $("#file-meta").textContent = $("#done-meta").textContent = meta;
  $("#done-when").textContent = s.submittedAt ? `Turned in ${fmtDate(new Date(s.submittedAt))}.` : "Your assignment has been submitted successfully.";
  $("#file-error").hidden = true;
  $("#sub-hint").textContent = s.status === "attached"
    ? "Your file is attached but not submitted yet. Select Turn in to complete your submission."
    : late ? "This assignment is past its due date. You can still turn in your work." : "Your work is submitted only after you select Turn in.";
  $("#sub-hint").hidden = s.status === "submitted";
  $("#turnin-btn").disabled = s.status !== "attached";
  $("#turnin-btn").hidden = s.status === "submitted";
  $("#unsubmit-btn").hidden = !(s.status === "submitted" && !late);
  $$(".max-mb").forEach((el) => (el.textContent = MAX_MB));
  renderComments();
}
function acceptFile(file) {
  const err = $("#file-error");
  const ext = file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "";
  const fail = (msg) => { err.textContent = msg; err.hidden = false; };
  if (!ALLOWED_EXT.includes(ext)) return fail(`“${file.name}” can’t be uploaded. Only PDF, DOC, and DOCX files are accepted.`);
  if (file.size === 0) return fail(`“${file.name}” is empty. Choose a file that contains your work.`);
  if (file.size > MAX_MB * 1024 * 1024) return fail(`“${file.name}” is ${fmtSize(file.size)}. The maximum file size is ${MAX_MB} MB.`);
  pickedFile = file;
  setSub(asCtx.cid, asCtx.item.id, { status: "attached", fileName: file.name, fileSize: file.size, fileType: ext, submittedAt: "" });
  refreshAfterSubmissionChange();
  toast("File attached. Select Turn in to submit.");
}
function refreshAfterSubmissionChange() {
  const y = window.scrollY; renderLearn(asCtx.cid, asCtx.item.id); window.scrollTo(0, y);
}
function renderComments() {
  const list = state.comments[subKey(asCtx.cid, asCtx.item.id)] || [];
  const name = state.user || "Student account";
  $("#pc-list").innerHTML = list.length
    ? list.map((c) => `<li><p class="comments__who"><strong>${esc(name)}</strong> <span>${esc(fmtDate(new Date(c.at)))}</span></p><p>${esc(c.text)}</p></li>`).join("")
    : '<li class="comments__empty">Only you and your instructor can see private comments.</li>';
}
// Uses the prototype date (Nov 04, 2026) with the real time of day
function simTimestamp() { const now = new Date(), d = new Date(SIM_NOW); d.setHours(now.getHours(), now.getMinutes(), 0, 0); return d.getTime(); }

/* Notifications */
function unreadCount() { return NOTIFICATIONS.filter((n) => !state.notifRead.includes(n.id)).length; }
function renderNotifBadge() {
  const n = unreadCount(), badge = $("#notif-count");
  badge.textContent = n > 9 ? "9+" : n;
  badge.hidden = n === 0;
  $("#notif-btn").setAttribute("aria-label", n ? `Notifications, ${n} unread` : "Notifications, all read");
}
function openNotifications() {
  const wasUnread = NOTIFICATIONS.filter((n) => !state.notifRead.includes(n.id)).map((n) => n.id);
  $("#notif-list").innerHTML = NOTIFICATIONS.map((n) => {
    const isNew = wasUnread.includes(n.id);
    const attrs = n.href ? `href="${n.href}"` : `href="#" data-toast="${esc(n.toast)}"`;
    return `<li><a class="notif${isNew ? " is-unread" : ""}" ${attrs}>
      <span class="notif__dot" aria-hidden="true"></span>
      <span class="notif__text"><span class="notif__meta">${esc(n.meta)}${isNew ? ' <span class="notif__new">New</span>' : ""}</span><strong>${esc(n.title)}</strong><span class="notif__body">${esc(n.body)}</span></span>
    </a></li>`;
  }).join("");
  // Viewing the panel marks everything as read (saved in localStorage)
  state.notifRead = NOTIFICATIONS.map((n) => n.id); saveState();
  renderNotifBadge();
}

/* Profile + settings (simulated) */
function openProfile() {
  const name = state.user || "Student account", guest = name === "Guest";
  const avg = state.enrolled.length ? Math.round(state.enrolled.reduce((s, id) => s + courseProgress(id), 0) / state.enrolled.length) : 0;
  openModal({
    title: "Student profile",
    body: `<div class="profile"><span class="avatar avatar--lg" aria-hidden="true">${esc(name.charAt(0).toUpperCase())}</span><div><p class="profile__name">${esc(name)}</p><p class="muted">${guest ? "Guest access · Prototype demo" : "Student · PUP Main Campus"}</p></div></div>
      <dl class="dl">
        <div><dt>College</dt><dd>${COLLEGE}</dd></div>
        <div><dt>Section</dt><dd>${PRIMARY_SECTION} · 3rd year</dd></div>
        <div><dt>Semester</dt><dd>${SEMESTER}, ${ACAD_YEAR}</dd></div>
        <div><dt>Enrolled courses</dt><dd>${state.enrolled.length}</dd></div>
        <div><dt>Overall progress</dt><dd>${avg}%</dd></div>
      </dl>
      <p class="note">Profile details are simulated in this prototype.</p>`,
    actions: [{ label: "Close" }, { label: "Go to My courses", cls: "btn--primary", onClick: () => go("#/courses") }],
  });
}
function openSettings() {
  const t = savedTheme() || "system";
  const opt = (v, label, hint) => `<label class="radio"><input type="radio" name="theme-choice" value="${v}"${t === v ? " checked" : ""} /><span><strong>${label}</strong><small>${hint}</small></span></label>`;
  openModal({
    title: "Account settings",
    body: `<fieldset class="fieldset"><legend>Appearance</legend>
        ${opt("light", "Light", "Bright background")}
        ${opt("dark", "Dark", "Easier on the eyes at night")}
        ${opt("system", "Use system setting", "Follow your device’s light or dark mode")}
      </fieldset>
      <div class="settings__reset"><div><strong>Reset prototype data</strong><p class="muted-sm">Clears enrollments, progress, submissions, and notification status saved in this browser.</p></div><button class="btn btn--outline btn--sm" type="button" data-action="reset-demo">Reset</button></div>`,
    actions: [{ label: "Done", cls: "btn--primary" }],
  });
  $$('input[name="theme-choice"]').forEach((r) => r.addEventListener("change", () => setTheme(r.value)));
}

/* ---------- 6. EVENTS ---------- */
function closeMenus() {
  $$(".dropdown__menu").forEach((m) => (m.hidden = true));
  $$('[aria-haspopup="true"]').forEach((b) => b.setAttribute("aria-expanded", "false"));
  $$(".hdr").forEach((h) => { h.classList.remove("is-open"); const t = $(".hdr__toggle", h); if (t) t.setAttribute("aria-expanded", "false"); });
}

const actions = {
  "choose-campus": (el) => {
    if (el.dataset.campus === "main") { state.campus = "main"; saveState(); go("#/landing"); }
    else toast("PUP Campuses is not part of this prototype. Choose PUP Main Campus.");
  },
  "toggle-menu": (el) => { const h = el.closest(".hdr"); const open = !h.classList.contains("is-open"); closeMenus(); h.classList.toggle("is-open", open); el.setAttribute("aria-expanded", open); },
  "toggle-dropdown": (el) => {
    const menu = $(".dropdown__menu", el.parentElement); const open = menu.hidden;
    closeMenus();
    menu.hidden = !open; el.setAttribute("aria-expanded", open);
  },
  "toggle-notifs": (el) => {
    const panel = $("#notif-panel"), open = panel.hidden;
    closeMenus();
    if (open) { openNotifications(); panel.hidden = false; el.setAttribute("aria-expanded", "true"); }
  },
  "notifs-unread": () => { state.notifRead = []; saveState(); closeMenus(); renderNotifBadge(); toast("All notifications marked as unread"); $("#notif-btn").focus(); },
  "toggle-theme": () => { setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"); },
  "open-profile": openProfile,
  "open-settings": openSettings,
  "reset-demo": () => {
    openModal({
      title: "Reset prototype data?",
      body: "<p>This clears your enrollments, lesson progress, submissions, comments, and notification status in this browser. Your theme choice is kept.</p>",
      actions: [{ label: "Cancel" }, { label: "Reset data", cls: "btn--primary", onClick: () => { try { localStorage.removeItem(STORE_KEY); } catch (e) {} location.hash = "#/"; location.reload(); } }],
    });
  },
  "close-modal": closeModal,
  "toggle-faq": (el) => { const open = el.getAttribute("aria-expanded") !== "true"; el.setAttribute("aria-expanded", open); el.nextElementSibling.hidden = !open; },
  "carousel-prev": () => setSlide(ui.carousel - 1),
  "carousel-next": () => setSlide(ui.carousel + 1),
  "guest-login": () => login("Guest"),
  "logout": () => { state.user = null; saveState(); closeMenus(); go("#/landing"); toast("You have been logged out."); },
  "toggle-sort": () => { ui.sortAsc = !ui.sortAsc; renderMyCourses(); },

  // Workspace
  "ws-toggle-side": () => { if (isMobile()) ui.wsDrawer = !ui.wsDrawer; else ui.wsCollapsed = !ui.wsCollapsed; applyWsLayout(); if (isMobile() && ui.wsDrawer) $("#ws-side .icon-btn").focus(); },
  "ws-hide-side": () => { if (isMobile()) ui.wsDrawer = false; else ui.wsCollapsed = true; applyWsLayout(); $(".ws__toggle").focus(); },
  "side-sec": (el) => toggleSection(el, ui.sideClosed),
  "main-sec": (el) => toggleSection(el, ui.mainClosed),
  "main-toggle-all": (el) => {
    const ids = getContent(el.dataset.course).sections.map((s) => s.id);
    const anyOpen = ids.some((id) => !ui.mainClosed.has(id));
    ids.forEach((id) => (anyOpen ? ui.mainClosed.add(id) : ui.mainClosed.delete(id)));
    rerenderKeepFocus('[data-action="main-toggle-all"]');
  },
  "toggle-done": (el) => {
    const cid = el.dataset.course, id = el.dataset.item, list = state.done[cid] || (state.done[cid] = []);
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    saveState();
    rerenderKeepFocus(`[data-action="toggle-done"][data-item="${id}"][data-loc="${el.dataset.loc}"]`);
    toast(i >= 0 ? "Marked as not done" : `Marked as done · Course progress ${courseProgress(cid)}%`);
  },

  // Assignment
  "choose-file": () => $("#file-input").click(),
  "remove-file": () => {
    pickedFile = null; $("#file-input").value = "";
    setSub(asCtx.cid, asCtx.item.id, { status: "none", fileName: "", fileSize: 0, fileType: "", submittedAt: "" });
    refreshAfterSubmissionChange(); toast("File removed");
    $("#drop-zone .btn").focus();
  },
  // Unenroll (My courses ⋮ menu) – always asks for confirmation first
  "unenroll": (el) => {
    const c = byId(el.dataset.course);
    if (!c || !isEnrolled(c.id)) return;
    openModal({
      title: "Unenroll from this course?",
      body: `<p>You are about to unenroll from <strong>${esc(c.name)}</strong> <span class="muted">(${esc(c.code)} · ${esc(c.section)})</span>.</p>
             <p class="modal__warn">You will lose access to this course. Your lesson progress, submitted work, and private comments in this course will be removed.</p>
             <p class="muted">You can enroll again later from the course catalog using the enrollment key.</p>`,
      actions: [{ label: "Cancel" }, { label: "Confirm Unenroll", cls: "btn--danger", onClick: () => unenroll(c.id) }],
    });
  },
  "turn-in": () => {
    const s = subOf(asCtx.cid, asCtx.item.id);
    if (s.status !== "attached") return;
    openModal({
      title: "Turn in your work?",
      body: `<p>You are about to submit <strong>${esc(s.fileName)}</strong> for <strong>${esc(asCtx.item.title)}</strong>.</p>
             <p class="muted">${isPastDue(asCtx.item) ? "This submission will be marked late." : "You can unsubmit before the due date if you need to make changes."}</p>`,
      actions: [{ label: "Cancel" }, { label: "Turn in", cls: "btn--primary", onClick: () => {
        setSub(asCtx.cid, asCtx.item.id, { status: "submitted", submittedAt: simTimestamp() });
        refreshAfterSubmissionChange();
        toast("Assignment turned in");
        setTimeout(() => { $("#submit-panel").scrollIntoView({ block: "nearest", behavior: "smooth" }); $("#unsubmit-btn").hidden ? null : $("#unsubmit-btn").focus({ preventScroll: true }); }, 0);
      } }],
    });
  },
  "unsubmit": () => {
    openModal({
      title: "Unsubmit assignment?",
      body: "<p>Your file stays attached, but your instructor will not see it until you turn it in again before the due date.</p>",
      actions: [{ label: "Cancel" }, { label: "Unsubmit", cls: "btn--primary", onClick: () => {
        setSub(asCtx.cid, asCtx.item.id, { status: "attached", submittedAt: "" });
        refreshAfterSubmissionChange(); toast("Assignment unsubmitted");
      } }],
    });
  },
};

function toggleSection(btn, closedSet) {
  const open = btn.getAttribute("aria-expanded") !== "true";
  btn.setAttribute("aria-expanded", open);
  btn.nextElementSibling.hidden = !open;
  if (open) closedSet.delete(btn.dataset.sec); else closedSet.add(btn.dataset.sec);
  if (closedSet === ui.mainClosed) $$('[data-action="main-toggle-all"]').forEach((b) => (b.textContent = getContent(b.dataset.course).sections.some((s) => !ui.mainClosed.has(s.id)) ? "Collapse all" : "Expand all"));
}
function rerenderKeepFocus(selector) {
  const y = window.scrollY;
  rerender();
  window.scrollTo(0, y);
  const el = $(selector); if (el) el.focus({ preventScroll: true });
}

function unenroll(cid) {
  const c = byId(cid);
  state.enrolled = state.enrolled.filter((id) => id !== cid);
  delete state.done[cid];
  Object.keys(state.submissions).concat(Object.keys(state.comments)).forEach((k) => {
    if (k.startsWith(cid + ":")) { delete state.submissions[k]; delete state.comments[k]; }
  });
  if (state.last && state.last.id === cid) state.last = null;
  saveState();
  renderMyCourses();
  toast(`Unenrolled from ${c.name} (${c.section}). You can enroll again from the course catalog.`);
  // The dialog returns focus to a button that no longer exists, so move focus to the page title
  setTimeout(() => $("#screen-courses h1").focus(), 0);
}

function login(name) { state.user = name; saveState(); go("#/home"); }

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-action],[data-toast],[data-go],[data-tab],[data-day],[data-cotab]");
  if (!e.target.closest(".dropdown")) closeMenus();
  if (!t) return;
  if (t.dataset.action) { e.preventDefault(); actions[t.dataset.action](t); }
  else if (t.dataset.toast) { e.preventDefault(); toast(t.dataset.toast); }
  else if (t.dataset.go) { go(t.dataset.go); }
  else if (t.dataset.tab) { ui.tab = t.dataset.tab; renderMyCourses(); }
  else if (t.dataset.cotab) { ui.coTab = t.dataset.cotab; renderCourseTab(parseRoute().id); }
  else if (t.dataset.day !== undefined) { ui.weekIdx = Number(t.dataset.day); renderDashboard(); }
});
// Close dropdowns after following a link inside them (e.g. a notification)
document.addEventListener("click", (e) => { const a = e.target.closest(".dropdown__menu a[href^='#/']"); if (a) closeMenus(); });

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!$("#modal").hidden) { closeModal(); return; }
    if (ui.wsDrawer) { ui.wsDrawer = false; applyWsLayout(); $(".ws__toggle").focus(); return; }
    const openMenu = $(".dropdown__menu:not([hidden])");
    closeMenus();
    if (openMenu) { const b = $('[aria-haspopup="true"]', openMenu.parentElement); if (b) b.focus(); }
  }
  // keep keyboard focus inside the open modal
  if (e.key === "Tab" && !$("#modal").hidden) {
    const f = $$("#modal button, #modal input, #modal a[href]").filter((x) => !x.disabled && x.offsetParent !== null);
    if (f.length) {
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  }
  // arrow keys move between course overview tabs
  if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && e.target.dataset && e.target.dataset.cotab) {
    const tabs = $$("[data-cotab]"), i = tabs.indexOf(e.target);
    const n = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    ui.coTab = n.dataset.cotab; renderCourseTab(parseRoute().id); n.focus();
  }
  if ($("#screen-landing").hidden === false && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
    if (e.key === "ArrowLeft") setSlide(ui.carousel - 1);
    if (e.key === "ArrowRight") setSlide(ui.carousel + 1);
  }
});
window.addEventListener("resize", () => { if (!$("#screen-learn").hidden) { if (!isMobile()) ui.wsDrawer = false; applyWsLayout(); } });

// Login
$("#login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const u = $("#login-user").value.trim(), p = $("#login-pass").value;
  const err = $("#login-error");
  if (!u || !p) { err.textContent = !u && !p ? "Enter your username and password." : !u ? "Enter your username." : "Enter your password."; err.hidden = false; (!u ? $("#login-user") : $("#login-pass")).focus(); return; }
  err.hidden = true; $("#login-pass").value = ""; login("Student account");
});

// My courses search
$("#my-search-form").addEventListener("submit", (e) => { e.preventDefault(); ui.myQuery = $("#my-search").value; renderMyCourses(); });
$("#my-search").addEventListener("input", (e) => { ui.myQuery = e.target.value; renderMyCourses(); });

// Enroll search + filters
$("#enroll-search-form").addEventListener("submit", (e) => { e.preventDefault(); ui.enrollQuery = $("#enroll-search").value; renderEnroll(); });
$("#enroll-search").addEventListener("input", (e) => { ui.enrollQuery = e.target.value; renderEnroll(); });
$("#f-college").addEventListener("change", (e) => { ui.dept = e.target.value; ui.section = ""; renderEnroll(); });
$("#f-section").addEventListener("change", (e) => { ui.section = e.target.value; renderEnroll(); });
$("#f-sem").addEventListener("change", (e) => { ui.sem = e.target.value; renderEnroll(); });
$("#reset-filters").addEventListener("click", () => {
  ui.dept = ""; ui.section = ""; ui.sem = "1"; ui.enrollQuery = "";
  $("#enroll-search").value = "";
  $("#f-year").selectedIndex = 0;
  renderEnroll();
  toast("Filters reset");
});

// Enrollment key
$("#key-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = e.currentTarget.dataset.course, key = $("#en-key").value.trim(), err = $("#key-error");
  if (!key) { err.textContent = "Enter the enrollment key to continue."; err.hidden = false; return; }
  if (key.toUpperCase() !== ENROLLMENT_KEY) { err.textContent = "Incorrect enrollment key. Check with your instructor and try again."; err.hidden = false; return; }
  err.hidden = true;
  if (isEnrolled(id)) { go("#/course/" + id); return; } // already enrolled: no second enrollment
  state.enrolled.push(id); saveState();
  ui.fromEnroll = id;
  go("#/course/" + id);
  toast(`You are now enrolled in ${byId(id).name} (${byId(id).section}).`);
});
$("#en-key").addEventListener("input", () => ($("#key-error").hidden = true));

// File selection + drag & drop
$("#file-input").addEventListener("change", (e) => { const f = e.target.files[0]; if (f) acceptFile(f); e.target.value = ""; });
const drop = $("#drop-zone");
["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("is-over"); }));
drop.addEventListener("drop", (e) => { const f = e.dataTransfer.files[0]; if (f) acceptFile(f); });

// Private comments
$("#pc-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = $("#pc-input").value.trim();
  if (!text) { $("#pc-input").focus(); return; }
  const k = subKey(asCtx.cid, asCtx.item.id);
  (state.comments[k] || (state.comments[k] = [])).push({ text, at: simTimestamp() });
  saveState(); $("#pc-input").value = ""; renderComments(); toast("Comment posted");
});

applyTheme();
window.addEventListener("hashchange", router);
router();
