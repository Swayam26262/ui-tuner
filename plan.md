# UI-Tuner – PLAN.md

## 1. Overview

UI‑Tuner is a web app that lets developers upload a UI screenshot (and later, URL) and get an AI‑driven audit with:

- Visual annotations on the screenshot (problem areas highlighted).
- Actionable fixes:
  - Rewritten copy.
  - WCAG‑compliant color suggestions.
  - Ready‑to‑paste CSS/Tailwind snippets.
- Simple style presets (e.g. Default, Modern, Brand‑aligned).

This plan targets a production‑ready MVP using **Next.js** and **MongoDB**.

***

## 2. Goals & Non‑Goals

### MVP Goals

- Authenticated users can:
  - Sign up / log in.
  - Upload a screenshot.
  - Trigger an audit.
  - View a results page with:
    - Annotated screenshot (basic bounding boxes).
    - Copy suggestions.
    - Color palette suggestions.
    - Tailwind/CSS snippet.
  - Export/copy CSS and optional JSON tokens.
- At least one style preset, ideally:
  - `default`
  - `modern`

### Non‑Goals (MVP)

- Complex multi‑screen audits.
- Team/workspace org, collaboration.
- Payments/billing.
- Perfect layout understanding (keep heuristics simple).

***

## 3. Tech Stack

- **Frontend / Backend:** Next.js 14+ (App Router, full‑stack)
- **Styling:** Tailwind CSS
- **Database:** MongoDB (Atlas) with Mongoose (or Prisma MongoDB)
- **Auth:** NextAuth.js (email/password credentials provider) or custom JWT
- **File Storage:**  
  - MVP: simple object storage (e.g. Cloudinary / S3 / Supabase Storage)
- **AI / LLM:** OpenAI (or compatible HTTP API)
- **OCR / Vision:**
  - MVP: Tesseract or a cloud OCR API
- **Deployment:**  
  - Frontend/Backend: Vercel (Next.js)  
  - DB: MongoDB Atlas

***

## 4. High-Level Milestones (6–8 Weeks)

### Milestone 1 – Project Setup (Week 1)

- Initialize Next.js app (App Router).
- Add Tailwind CSS and base design system.
- Connect to MongoDB (Mongoose/Prisma).
- Basic layout and navigation shell.

### Milestone 2 – Auth & Dashboard (Week 2)

- Implement sign up / login with secure password hashing.
- Protect app routes using server components/middleware.
- Build `/dashboard`:
  - List of user audits (empty state + “New Audit” CTA).

### Milestone 3 – Upload & Persistence (Week 3)

- Build `/audit/new` page with:
  - Screenshot file upload (PNG/JPEG).
  - Style preset selection.
- API route to:
  - Upload image to storage.
  - Create `Audit` doc in MongoDB with `status = "processing"`.

### Milestone 4 – Analysis Pipeline (Week 4)

- Implement basic analysis pipeline:
  - OCR: extract text + bounding boxes.
  - Color & contrast checks (simple WCAG AA).
  - Basic spacing/alignment heuristics on bounding boxes.
- Produce `issues[]` structure and store as raw analysis on audit.

### Milestone 5 – LLM + Suggestions (Week 5)

- Integrate LLM API to:
  - Rewrite weak copy.
  - Convert issues into dev‑friendly suggestions.
- Generate:
  - Suggested color palette (WCAG‑passing).
  - Tailwind/CSS snippet and tokens JSON.
- Save final `resultJson` on Audit and mark as `status = "done"`.

### Milestone 6 – Results UI & Style Presets (Week 6)

- Build `/audit/[id]`:
  - Display annotated screenshot (Canvas/SVG overlay).
  - Side panel with:
    - Copy suggestions.
    - Colors.
    - CSS snippet with “Copy” buttons.
- Add style toggles:
  - Reuse cached raw analysis + re‑run “suggestion generation” for another preset.

### Milestone 7 – Polish, QA, Launch (Weeks 7–8)

- Error states, loading skeletons, empty states.
- Basic logging and monitoring (e.g. Vercel logs).
- Accessibility pass on UI‑Tuner itself.
- Deploy to production environment.

***

## 5. Epics & Task Breakdown

### Epic A – Project & Infrastructure

- [ ] Init Next.js (TypeScript, App Router).
- [ ] Configure Tailwind and basic theme (typography, spacing, colors).
- [ ] Set up MongoDB Atlas cluster.
- [ ] Add DB connection utility (e.g. `/lib/db.ts` with connection caching).
- [ ] Configure environment variables (`.env.local`) for DB URI, LLM key, storage, etc.

### Epic B – Auth

- [ ] Decide auth strategy:
  - NextAuth (Credentials provider) OR custom auth with JWT.
- [ ] Define `User` model (MongoDB).
- [ ] Implement registration API:
  - Validate email/password.
  - Hash password with bcrypt.
- [ ] Implement login API:
  - Validate credentials.
  - Generate session/JWT.
- [ ] Wire Next.js middleware / server components to enforce protected routes.
- [ ] Frontend:
  - `/signup` and `/login` pages.
  - Auth state (client) + redirects.

### Epic C – Audit Data & API

- [ ] Define `Audit` model (MongoDB):
  - `userId`
  - `imageUrl`
  - `url` (optional, reserved for future)
  - `styleChoice`
  - `status` (`"processing" | "done" | "failed"`)
  - `createdAt`
  - `resultJson` (full report)
- [ ] API: `POST /api/audits`
  - Accept file upload and style choice.
  - Save file to storage (Cloudinary or S3).
  - Create audit with `status = "processing"`.
- [ ] API: `GET /api/audits`
  - Return user’s audits (summary).
- [ ] API: `GET /api/audits/[id]`
  - Return full audit (imageUrl + resultJson).

### Epic D – Analysis Pipeline

- [ ] Service: `analyzeScreenshot(imageUrl) → rawAnalysis`
  - [ ] Download or access image from storage.
  - [ ] Run OCR (Tesseract or API):
    - Extract text + bounding boxes.
  - [ ] Extract color info per text element.
  - [ ] Contrast checking:
    - Compute contrast ratios.
    - Flag failures vs WCAG AA.
  - [ ] Simple spacing/alignment heuristics:
    - Compare left x positions for text in same “column”.
    - Determine if vertical gaps fall below a minimum threshold.
  - [ ] Return structured issues list with coordinates and severity.

- [ ] Background execution strategy (MVP):
  - Simple: run analysis immediately inside `POST /api/audits` (with spinner on FE).
  - Or: create separate API / cron / queue for long running tasks later.

### Epic E – LLM & Suggestion Engine

- [ ] Service: `generateSuggestions(rawAnalysis, styleChoice, brandColors?) → resultJson`
  - [ ] Design prompt template(s) for:
    - Copy rewriting.
    - Explanation of issues.
    - Mapping styleChoice to tone/layout guidelines.
  - [ ] Call LLM API securely (server side).
  - [ ] Parse LLM output into:
    - `suggestions.copy[]`
    - `suggestions.colors`
    - `suggestions.css`
    - `suggestions.tokens`
- [ ] Combine rawAnalysis + suggestions into final `resultJson`.
- [ ] Update Audit doc: set `status = "done"` and store `resultJson`.

### Epic F – UI: Dashboard, New Audit, Results

- Dashboard (`/dashboard`)
  - [ ] Fetch audits via `GET /api/audits`.
  - [ ] Render list (title, date, status).
  - [ ] “New Audit” button → `/audit/new`.

- New Audit (`/audit/new`)
  - [ ] File upload UI:
    - Drag & drop + fallback file picker.
  - [ ] Style preset selector (Default, Modern).
  - [ ] Submit to `POST /api/audits`.
  - [ ] On success, redirect to `/audit/[id]` and show “Processing…” state until results ready (for inline processing, simply wait for response and then show).

- Audit Detail (`/audit/[id]`)
  - [ ] Fetch audit data from API route or using server component.
  - [ ] Layout:
    - Left: screenshot with overlay.
    - Right: accordion or tabs for Copy / Colors / CSS / Issues.
  - [ ] Screenshot annotations:
    - Render image.
    - Overlay divs or SVG rects for each `issue.coords`.
    - Number labels tied to issue list.
  - [ ] Style toggle:
    - When user changes preset, hit `/api/audits/[id]/regenerate?style=modern` or similar to re‑run `generateSuggestions` based on cached rawAnalysis.
  - [ ] “Copy CSS” and “Copy tokens JSON” buttons with toasts.

### Epic G – Settings & Brand Tokens (Optional MVP+)

- [ ] `/settings` page:
  - [ ] Display/update user name.
  - [ ] Save brand colors (primary, secondary, background, text).
- [ ] Use brand colors in `generateSuggestions` when styleChoice = `brand`.

***

## 6. API Design (Next.js Route Handlers)

Using App Router (e.g., `app/api/.../route.ts`):

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/audits`
- `POST /api/audits`
- `GET /api/audits/[id]`
- (Optional) `POST /api/audits/[id]/regenerate` (for style change)
- (Optional) `GET /api/styles` (return preset definitions)

***

## 7. Data Models (Mongoose Example)

**User**

```ts
const UserSchema = new Schema(
  {
    email: { type: String, unique: true, required: true },
    passwordHash: { type: String, required: true },
    name: { type: String },
    preferences: {
      defaultStyle: { type: String, default: "default" },
      brandColors: {
        primary: String,
        secondary: String,
        background: String,
        text: String
      }
    }
  },
  { timestamps: true }
);
```

**Audit**

```ts
const AuditSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    imageUrl: { type: String, required: true },
    url: { type: String },
    styleChoice: { type: String, default: "default" },
    status: {
      type: String,
      enum: ["processing", "done", "failed"],
      default: "processing"
    },
    resultJson: { type: Schema.Types.Mixed }
  },
  { timestamps: true }
);
```

***

## 8. Project Structure (Next.js App Router)

```text
app/
  layout.tsx
  page.tsx                // Landing (marketing or redirect to /dashboard if logged in)

  login/
    page.tsx
  signup/
    page.tsx
  dashboard/
    page.tsx
  audit/
    new/
      page.tsx
    [id]/
      page.tsx
  settings/
    page.tsx

  api/
    auth/
      register/route.ts
      login/route.ts
      me/route.ts
    audits/
      route.ts           // GET (list), POST (create)
      [id]/route.ts      // GET (single)
      [id]/regenerate/route.ts // POST (optional, style re-gen)

lib/
  db.ts
  auth.ts
  storage.ts
  analysis/
    ocr.ts
    contrast.ts
    layout.ts
    index.ts
  llm/
    openai.ts
    prompts.ts
  css/
    generator.ts

models/
  User.ts
  Audit.ts

components/
  AuthForm.tsx
  AuditCard.tsx
  Uploader.tsx
  AnnotatedImage.tsx
  SuggestionsPanel.tsx
  StyleToggle.tsx
  Layout/
    AppShell.tsx
```

***

## 9. Quality, Testing & Launch Checklist

### Testing

- [ ] Unit tests (Jest / Vitest):
  - Contrast calculations.
  - Simple layout heuristic functions.
  - CSS generator mapping (input → Tailwind classes).
- [ ] API tests:
  - Auth routes.
  - Audit creation and fetching.
- [ ] E2E (Playwright/Cypress):
  - Signup → Login → New Audit → See Results (happy path).

### Performance & Reliability

- [ ] Time audit: end‑to‑end analysis target < 10–15s per screenshot.
- [ ] Graceful timeouts and user messaging if LLM/OCR is slow.
- [ ] Basic logging (console + Vercel logs).

### Security

- [ ] Store passwords with bcrypt.
- [ ] Validate image file size and type.
- [ ] Protect all audit routes via session/JWT guard.
- [ ] Add CSRF protection if needed (depending on auth pattern).

### Launch

- [ ] Production build on Vercel.
- [ ] Environment variables set for prod (DB, LLM, storage).
- [ ] Manual smoke test:
  - New user.
  - Upload 2–3 different screenshots.
  - Verify issues, suggestions, and CSS output are reasonable.

***

[1](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/159395010/8b618c82-4f85-4b02-812a-2081dcf733c6/UI-Tuner-MVP-Plan.pdf)