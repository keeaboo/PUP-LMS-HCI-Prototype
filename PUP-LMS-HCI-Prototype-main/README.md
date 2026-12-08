# PUP Learning Management System – HCI Prototype

A working, responsive prototype of the PUP Main Campus LMS, built from our Figma screens with plain **HTML, CSS and vanilla JavaScript** (no frameworks, no build step, no backend).

## How to run
**Easiest:** double-click `index.html` (Chrome, Edge, Firefox, Safari).
**Local server (optional):** in this folder run `python3 -m http.server 8000`, then open http://localhost:8000

An internet connection is only used to load the Inter font from Google Fonts. Without it, the site still works with the system font.

To start the demo over, open `index.html?reset=1`, or use **☰ → Account settings → Reset prototype data**.

## Files
| File | Purpose |
|---|---|
| `index.html` | All screens (one `<section class="screen">` each), the shared header, modal and footer |
| `styles.css` | Light and dark color tokens at the top (`:root` and `:root[data-theme="dark"]`), then styles per screen, then responsive rules |
| `app.js` | Course data and content (top of file), saved state, router, screens, and all interactions |
| `assets/pup-logo.png` | Official PUP logo |
| `assets/carousel/slide-1..3.svg` | **Placeholder** carousel images (replace these) |

## The user journey (try it)
1. **Campus selection** → *PUP Main Campus* → **Landing** page.
2. **Login**: any username and password, or **Preview as guest** (prototype demo access).
3. **Home**: welcome message, **Continue learning** card, site announcements, student support.
4. **Courses** (My courses): a spacious list with status, progress, the next activity, and a **Start / Resume / Review** button.
5. **Course overview** (select a course name): course introduction, information strip, and tabs (**Overview, Learning outcomes, Course content, Announcements**). **Resume course** opens the classroom.
5b. **⋮ menu** on each My courses card: *Course overview* or *Unenroll from course* (with confirmation).
6. **Course workspace**: a collapsible **Course contents** sidebar (a drawer on mobile), collapsible weekly sections, lessons, activities, and assessments.
7. **Lessons**: select **Mark as done**. Progress updates in the sidebar, overview, My courses, Home and Dashboard.
8. **Programming exercise 4**: **Add or upload file** (PDF/DOC/DOCX, maximum 25 MB) → replace or remove it → **Turn in** → confirm → **Submitted** (with **Unsubmit** available before the due date). Private comments are also available.
9. **Enroll in a course** (My courses → *+ Enroll in a course*): choose **Computer Science (BSCS)**, then a section (**BSCS 3-4** or **BSCS 3-3**). Open a course you are not enrolled in and enter the key **`PUP-2026`**.

## What changed in this revision
- **Home:** Quick Access removed. The page now shows only the welcome message, Continue learning, site announcements, and a compact student support strip.
- **Site announcements (landing):** the date, title and description share one left edge, with even padding and a maroon accent.
- **Notifications:** a bell with a red unread count opens a panel. Opening the panel marks the notifications as read, and the badge disappears. Unread and read items look different, and the read status is saved. *Mark all as unread (demo)* resets them.
- **Hamburger menu (☰):** Student profile, Account settings (appearance and reset), a dark mode switch, and Log out. Desktop navigation stays visible. On small screens the page links move into this menu, so nothing overlaps.
- **My courses:** a list layout (inspired by course-list spacing patterns) with statuses: *Not started, In progress, Completed*. The catalog and enrollment pages stay separate.
- **Course overview:** a PUP-branded introduction, an information strip, and working tabs. No invented ratings, enrollment counts, or certificates.
- **Course workspace:** General, Announcements, Week 7 and Week 8 sections, clickable materials, and Previous/Next navigation.
- **Mark as done:** works for lessons only, is saved, and updates progress. Assignments are completed by **Turn in**, never by Mark as done.
- **Assignment submission:** the "Your work" panel sits beside the instructions on desktop and below them on mobile. It shows the statuses *Assigned, Draft · File attached, Submitted, Overdue*.
- **Login:** a clear hierarchy. *Log in* is the primary action, *Create an account* is secondary, and *Preview as guest* is a small, labelled demo link.
- **Dark mode:** a designed dark theme with token-based colors, adjusted maroon and gold accents, and styled menus, modals, forms and upload areas. The theme follows the system setting on the first visit. Use the ☰ switch, Account settings, or the sun/moon button on public pages to override it. The choice is saved in `localStorage` (`pup-lms-theme`).

## Course catalog, departments and sections
- The demo student is a **BSCS 3rd-year student in section BSCS 3-4**, 1st Semester, A.Y. 2026–2027. They are already enrolled in six BSCS 3-4 courses.
- **Enrollment demo – Principles of Programming Languages (COMP 021, BSCS 3-4):** this is the one BSCS 3-4 course the student is *not* enrolled in yet.
  1. Choose Computer Science (BSCS) → BSCS 3-4. The PPL card is listed first, marked **Not enrolled**, with an **Enroll** button.
  2. Select **Enroll** to open the confirmation step. It shows the course details and a "Not enrolled" status, and asks for the enrollment key (`PUP-2026`).
  3. Select **Confirm enrollment**. The course opens and appears in My courses as *Not started*.
  4. In the catalog it now shows **✓ Enrolled** with *Open course*, and the Enroll button is gone. The enrollment is saved in `localStorage`.

  To repeat the demo, unenroll from PPL using the ⋮ menu in My courses.
- **BSCS 3-3** is the second example section. It offers the same six enrolled subjects (PPL is the BSCS 3-4 enrollment demo only), and the student is not enrolled in them, so they can be used to try enrollment.
- The **Enroll in a course** page starts empty. *Department* shows "Select department", and *Section* is disabled until a department is chosen. *Academic Year* (A.Y. 2026–2027) and *Semester* (1st Semester) are already set. Courses appear only after Department and Section are chosen. *Reset filters* returns to this starting state.
- **Information Technology (BSIT)** is a demonstration option only. Selecting it shows a message that the IT catalog is not implemented. No IT courses exist in the data.
- Choosing *2nd Semester* shows a message that enrollment for that term is not open yet.
- BSCS 3-4 courses: Computer Programming 2, Discrete Mathematics, Human-Computer Interaction, Automata Theory and Formal Languages, Software Engineering 1, The Life and Works of Rizal (all enrolled), and Principles of Programming Languages (not enrolled). BSCS 3-3 offers the first six.
- **These subjects, codes and details are sample data for this prototype. They are not verified PUP curriculum information.**
- Data saved by earlier versions (sections BSCS X-X / Y-Y) is moved to the new course ids automatically, and old links such as `#/learn/comp009-xx/pe4` still work.

## Unenrolling from a course
Use this if you enrolled in the wrong section:
1. In **My courses**, open the **⋮** menu on the course card and choose **Unenroll from course**.
2. A confirmation dialog warns that you will lose access to the course. **Cancel** is focused by default, so pressing Enter never unenrolls by accident.
3. Select **Confirm Unenroll**. The course is removed from My courses and shows **View course** again in the catalog, so you can re-enroll with the key.

Unenrolling also clears that course's lesson progress, submissions and private comments. The change is saved in `localStorage`, so it stays after a refresh.

## How progress is calculated
Each BSCS 3-4 course in `COURSES` has a starting `progress` value (the progress already earned before the items shown in the workspace). Lessons and assignments in the workspace fill the rest:

`progress = starting progress + (100 − starting progress) × (completed items ÷ trackable items)`

Example: Computer Programming 2 starts at 65%. Completing its 3 lessons and Programming exercise 4 brings it to 100% (**Completed**). Quizzes are shown but are not part of this prototype, so they don't count.

## Editing content
- Departments and sections: `DEPARTMENTS` in `app.js`. Courses (name, code, section, starting progress, next activity): `COURSES`.
- Workspace sections, lessons, assignments, learning outcomes, and announcements: `COURSE_CONTENT` in `app.js`. Only Computer Programming 2 has full content in our designs. The other courses get a minimal *General + Current activities* workspace.
- Notifications: `NOTIFICATIONS`. Enrollment key: `ENROLLMENT_KEY`. Accepted file types and size: `ALLOWED_EXT`, `MAX_MB`.
- The prototype's "today" is **Wed, Nov 4, 2026** (`SIM_NOW`), which matches the dashboard design. It decides the Overdue and Unsubmit behavior.

## Notes
- Everything is simulated. Selected files are never uploaded, and only the file name, type and size are saved.
- Saved in the browser (`localStorage` key `pup-lms-demo-v1`): campus, login, enrollments, lesson completion, submissions, private comments, notification read status, and the last opened course. Data saved by the previous version is upgraded automatically.
- Lesson text is short sample content written for the prototype, labelled as such on each lesson.
- Not designed, so they show a small notice (toast): PUP Campuses, Forgot password, Create account, Help/Privacy links, video tutorials, and taking quizzes.


## Photo backgrounds
- `assets/images/pup-main-building.jpg` – faded background of the first page (campus selection).
- `assets/images/pup-pillars.jpg` – faded background of the Login page.
To change how strong they look, edit the `opacity` values in the "PHOTO BACKGROUNDS" section at the bottom of `styles.css`. To swap a photo, replace the file (keep the name) or change the `url(...)` there.
