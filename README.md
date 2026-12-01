# Practice Work #12: Code-Based vs Low-Code Smart Campus Room Availability Checker

- **Student:** Yusupov Yusufjon (ID: `25B032389`)
- **Class:** Software Engineering, Tuesday 16:00–19:00
- **Code-Based Live Demo (Bolt.new):** https://smart-campus-room-av-a29v.bolt.host
- **Low-Code Live Demo (Appsmith):** https://yusufi.appsmith.com/app/my-first-application/page1-6b05bf3ab238dbe867c4a2b0?environment=production

---

## 1. Shared Requirement & Acceptance Criteria Contract

**User Story:**  
As a student, I want to check a campus room's availability for a specific future start time and duration so that I can select a valid, conflict-free booking interval.

**Input / Output Contract:**
- **Inputs:** `roomId` (string), `campusTime` (HH:MM), `startTime` (HH:MM), `duration` (minutes, integer), `isBlocked` (boolean), `existingBookings` (read-only array).
- **Outputs:** `available` (boolean), `reasonCode` (`AVAILABLE`, `PAST_START_TIME`, `INVALID_DURATION`, `ROOM_BLOCKED`, `OVERLAP`, `OUT_OF_BOUNDS`), `message` (human-readable string).

**Acceptance Criteria (AC1–AC6):**
- **AC1:** Start time must be strictly in the future relative to the supplied current campus time (`start > campusTime`).
- **AC2:** Duration must be greater than `0` and at most `120` minutes (`0 < duration <= 120`).
- **AC3:** Intervals overlapping with existing bookings must return `Unavailable` with a clear reason; touching endpoints (e.g., `09:00–10:00` and `10:00–11:00`) are allowed.
- **AC4:** A blocked room (`Aurora 102`) must always return `Unavailable` with a clear reason.
- **AC5:** Display a clear `Available` or `Unavailable` decision without mutating existing booking records.
- **AC6:** Invalid inputs produce clear validation error feedback, and UI remains usable on desktop and mobile widths.

---

## 2. Eight-Case Test Table (T1–T8)

*Baseline configuration: Room `Aurora 101` (existing bookings: `09:00–10:00`, `12:00–13:00`), Room `Aurora 102` (blocked), Current campus time: `08:00`.*

| Test ID | Scenario & Input | Expected Result | Code-Based (Bolt.new) Observed | Low-Code (Appsmith) Observed |
| :--- | :--- | :--- | :--- | :--- |
| **T1** | Valid free interval (`Aurora 101`, start `10:30`, `60` min) | `Available` | `Available` (`AVAILABLE`) — **PASS** | `Available` (`AVAILABLE`) — **PASS** |
| **T2** | Overlapping booking (`Aurora 101`, start `09:30`, `60` min) | `Unavailable` (Overlap) | `Unavailable` (`OVERLAP`) — **PASS** | `Unavailable` (`OVERLAP`) — **PASS** |
| **T3** | Blocked room (`Aurora 102`, start `10:30`, `60` min) | `Unavailable` (Blocked) | `Unavailable` (`ROOM_BLOCKED`) — **PASS** | `Unavailable` (`ROOM_BLOCKED`) — **PASS** |
| **T4** | Zero duration (`Aurora 101`, start `10:30`, `0` min) | Validation error | `Unavailable` (`INVALID_DURATION`) — **PASS** | `Unavailable` (`INVALID_DURATION`) — **PASS** |
| **T5** | Duration > 120 min (`Aurora 101`, start `10:30`, `121` min) | Validation error | `Unavailable` (`INVALID_DURATION`) — **PASS** | `Unavailable` (`INVALID_DURATION`) — **PASS** |
| **T6** | Past start time (`Aurora 101`, start `07:30`, `60` min) | Validation error | `Unavailable` (`PAST_START_TIME`) — **PASS** | `Unavailable` (`PAST_START_TIME`) — **PASS** |
| **T7** | Adjacent non-overlapping (`Aurora 101`, start `10:00`, `60` min) | `Available` | `Available` (`AVAILABLE`) — **PASS** | `Available` (`AVAILABLE`) — **PASS** |
| **T8** | Data immutability after all checks | Bookings list unchanged | Bookings array unmodified — **PASS** | Table data unmodified — **PASS** |

---

## 3. Comparison Matrix

| Criterion | Code-Based (React / TypeScript in Bolt.new) | Low-Code (Appsmith Cloud Free Tier) |
| :--- | :--- | :--- |
| **Functional tests** | `8 / 8` | `8 / 8` |
| **Build and repair time** | `15 min` (refactoring baseline from Practice #6) | `35 min` (UI assembly, JSObject binding, widget debugging) |
| **Customization** | Full control over custom 24-hour visual timeline, responsive CSS breakpoints, and domain types. | Constrained to pre-built widgets (`Select`, `Input`, `Table`); custom timeline visualization is not natively supported without external embeds. |
| **Security controls** | Full control over input sanitization, React JSX auto-escaping against XSS, and CSP headers. | Platform-managed RBAC and public link toggles; custom JS expressions run in a sandboxed client context. |
| **Versioning / portability** | Standard Git commits (`src/lib/availability.ts`), portable to any static host or Node environment. | Exportable as a proprietary JSON schema (`My first application.json`); locked to the Appsmith runtime. |
| **Ongoing cost** | `$0` (free static hosting via GitHub Pages / Vercel / Bolt). | `$0` on Free tier (limited to 5 users, 3 Git repos, and Appsmith branding). |

**Platform Recommendation:**  
For a **student-facing production Smart Campus portal**, the **Code-based (React/TypeScript)** approach is recommended due to superior mobile responsiveness, custom schedule visualization, zero per-user licensing fees, and standard Git CI/CD workflows. **Low-code (Appsmith)** is better suited for internal administrative dashboards where rapid CRUD table integration outweighs custom UI needs.

---

## 4. Security Review Checklist (Lecture #12 Perspective)

- [x] **Input Validation & XSS:** Both solutions validate time strings (`HH:MM`) and numeric bounds (`1–120`). React escapes rendered strings by default; Appsmith `Text` widgets render plain text without executing raw HTML scripts.
- [x] **Public Sharing & Permissions:** No authentication or real student records are exposed. Appsmith public sharing was explicitly verified in an incognito session to ensure edit access remains restricted to the workspace owner.
- [x] **Secrets & Connectors:** Zero API keys, database credentials, or external connectors are stored in client-side code or exported JSON files.
- [x] **SCA (Software Composition Analysis):** In the code-based app, the developer is responsible for auditing `package.json` dependencies (`npm audit`). In Appsmith, underlying platform runtime patches are managed by the vendor, though custom `JSObject` logic remains the developer's responsibility.
- [x] **DAST (Manual Runtime Checks):** Boundary inputs (`0`, `121`, malformed strings, and script-like strings `<script>`) were manually tested at runtime without crashing either UI.

---

## 5. Short AI-Use Reflection

AI assistants (`Claude 3.5 Sonnet` in Bolt.new and `Gemini`) accelerated refactoring the interval contract and generating the Appsmith `JSObject` boilerplate. However, AI-generated code required manual verification and debugging: in Appsmith, initial widget name mismatches (`Input2`/`Input3`), strict string `.trim()` type errors on numeric inputs, and `Select` option key bindings had to be diagnosed and fixed manually using runtime linter logs.
