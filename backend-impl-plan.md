# UI-Tuner – Backend Implementation Plan (Post-UI Phase)

## Overview

This document outlines the **backend implementation phase** for UI-Tuner, to be executed **after the UI screenshots and frontend components are finalized**. This phase focuses on integrating the server-side logic, database, and **Google Gemini API** for AI-driven analysis.

---

## Phase Sequence

### Phase 1: UI Design & Component Completion ✅ (Prerequisite)
- UI screenshot designs finalized
- Frontend components tested and approved
- Component library ready for backend integration

### Phase 2: Backend Implementation (This Plan)
- Backend services and APIs
- Database models and connections
- Google Gemini LLM integration
- Image analysis and OCR pipeline
- File storage configuration
- Authentication system
- Testing and deployment

---

## 1. Backend Tech Stack (Updated)

| Component | Technology | Notes |
|-----------|-----------|-------|
| **Backend Framework** | Next.js 14+ (App Router) | Full-stack server-side rendering |
| **Database** | MongoDB + Mongoose/Prisma | Document-based, flexible schema |
| **Authentication** | NextAuth.js or Custom JWT | Session management |
| **LLM Integration** | **Google Gemini API** | Vision + text generation for analysis |
| **File Storage** | Cloudinary / AWS S3 / Supabase Storage | Image hosting and retrieval |
| **OCR / Vision** | Google Cloud Vision API / Tesseract.js | Text extraction + bounding boxes |
| **Image Processing** | Sharp / Jimp | Image manipulation and metadata |
| **Type Safety** | TypeScript | Full type coverage |
| **Validation** | Zod / Yup | Request/response validation |
| **Logging** | Pino / Winston | Structured logging |
| **Deployment** | Vercel + MongoDB Atlas | Production-grade hosting |

---

## 2. Google Gemini Integration (Key Change)

### 2.1 Why Gemini?

**Google Gemini API** advantages:
- **Built-in vision capabilities**: Directly analyze images without separate vision API calls
- **Cost-effective**: Competitive pricing for multi-modal analysis
- **Strong code generation**: Excellent for CSS/Tailwind snippet generation
- **Faster response times**: Optimized for UI/design analysis tasks
- **No separate OCR needed**: Can extract text directly from images

### 2.2 API Configuration

**Environment Variables:**
```
GOOGLE_GEMINI_API_KEY=your_api_key_here
GOOGLE_GEMINI_MODEL=gemini-pro-vision
```

**Initialization:**
```typescript
// lib/llm/gemini.ts
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: "gemini-pro-vision" });

export async function analyzeScreenshotWithGemini(imageData: Buffer | string) {
  const prompt = `You are a UI/UX expert auditor. Analyze this screenshot and provide:
1. Text content with approximate locations
2. Color scheme analysis
3. Accessibility issues (contrast, spacing, alignment)
4. Copy improvement suggestions
5. WCAG-compliant color palette
Return as JSON.`;

  const result = await model.generateContent([
    prompt,
    { inlineData: { data: imageData, mimeType: "image/png" } }
  ]);

  return JSON.parse(result.response.text());
}
```

---

## 3. Backend Implementation Phases

### **Phase 2A: Infrastructure & Database Setup (Days 1–3)**

**Tasks:**
- [ ] Configure MongoDB Atlas cluster
- [ ] Set up Mongoose connection utility with caching (`lib/db.ts`)
- [ ] Create User model (email, passwordHash, preferences, brandColors)
- [ ] Create Audit model (userId, imageUrl, styleChoice, status, resultJson, rawAnalysis)
- [ ] Configure environment variables locally and on Vercel
- [ ] Add TypeScript interfaces for type safety

**Deliverables:**
- Database connection utility
- Mongoose models with proper indexing
- `.env.example` file with all required keys

---

### **Phase 2B: Authentication System (Days 4–6)**

**Tasks:**
- [ ] Set up NextAuth.js with Credentials provider OR custom JWT auth
- [ ] Implement password hashing (bcrypt)
- [ ] Create auth API routes:
  - `POST /api/auth/register` – User registration with validation
  - `POST /api/auth/login` – Login with session/JWT generation
  - `GET /api/auth/me` – Verify current user
  - `POST /api/auth/logout` – Session cleanup
- [ ] Implement middleware for protected routes
- [ ] Add refresh token logic if using JWT
- [ ] Create authentication context for frontend

**Deliverables:**
- Auth API routes with error handling
- Auth middleware for route protection
- User session validation

---

### **Phase 2C: File Upload & Storage Integration (Days 7–9)**

**Tasks:**
- [ ] Configure file storage (Cloudinary / AWS S3 / Supabase)
- [ ] Create upload utility (`lib/storage.ts`):
  - File validation (PNG/JPEG only, max 10MB)
  - Secure upload with user context
  - Image URL generation
- [ ] Implement `POST /api/audits` route:
  - Accept multipart file upload + style choice
  - Validate and store image
  - Create Audit document with `status: "processing"`
  - Return audit ID
- [ ] Add error handling and user feedback

**Deliverables:**
- Upload API route
- Storage utility with error handling
- File validation middleware

---

### **Phase 2D: Image Analysis Pipeline with Gemini (Days 10–15)**

**Tasks:**
- [ ] Create analysis service (`lib/analysis/index.ts`):
  - Download image from storage
  - Extract image metadata (dimensions, format)
- [ ] Integrate Google Gemini API (`lib/llm/gemini.ts`):
  - Build comprehensive analysis prompt
  - Parse Gemini's JSON response
  - Extract: text blocks, colors, layout issues, accessibility problems
- [ ] Implement structured analysis:
  - Text element detection with bounding boxes
  - Color extraction per element
  - Contrast ratio calculations
  - Spacing/alignment checks
  - WCAG AA compliance assessment
- [ ] Store raw analysis in Audit document
- [ ] Create background job to update Audit status

**Analysis Prompt Structure:**
```
Analyze this UI screenshot and provide JSON with:
{
  "textElements": [
    {
      "content": "string",
      "fontSize": "number",
      "color": "hex",
      "x": "number",
      "y": "number",
      "width": "number",
      "height": "number",
      "contrast": "ratio"
    }
  ],
  "colorPalette": ["#hex1", "#hex2", ...],
  "issues": [
    {
      "type": "contrast|spacing|alignment|clarity",
      "severity": "high|medium|low",
      "description": "string",
      "location": { "x": num, "y": num, "width": num, "height": num }
    }
  ],
  "wcagViolations": [...]
}
```

**Deliverables:**
- Analysis service
- Gemini integration module
- Raw analysis storage schema

---

### **Phase 2E: Suggestion Generation Engine (Days 16–20)**

**Tasks:**
- [ ] Create suggestion generator (`lib/llm/suggestions.ts`):
  - Accept raw analysis + style choice
  - Build prompt template for:
    - Copy rewriting (clarity, tone, brand voice)
    - Color palette suggestions (WCAG-compliant)
    - CSS/Tailwind recommendations
    - Layout improvements
- [ ] Call Gemini API with refined prompts
- [ ] Parse suggestions into structured format:
  ```json
  {
    "copy": [
      { "original": "...", "suggested": "...", "reason": "..." }
    ],
    "colors": {
      "palette": ["#hex1", "#hex2", ...],
      "mapping": { "primary": "#hex", ... }
    },
    "css": "/* Tailwind/CSS snippet */",
    "tokens": { "spacing": {}, "colors": {}, ... }
  }
  ```
- [ ] Combine raw analysis + suggestions into final `resultJson`
- [ ] Update Audit document: `status: "done"` + `resultJson`

**Deliverables:**
- Suggestion generation service
- Prompt templates for different styles
- Result JSON schema

---

### **Phase 2F: API Routes & Endpoints (Days 21–25)**

**Create all backend APIs:**

**Authentication:**
- [ ] `POST /api/auth/register` – User signup
- [ ] `POST /api/auth/login` – User login
- [ ] `GET /api/auth/me` – Current user info
- [ ] `POST /api/auth/logout` – Logout

**Audit Management:**
- [ ] `GET /api/audits` – List user's audits (with pagination)
- [ ] `POST /api/audits` – Create new audit (upload + analysis trigger)
- [ ] `GET /api/audits/[id]` – Get audit details + results
- [ ] `POST /api/audits/[id]/regenerate` – Re-run suggestion generation with different style
- [ ] `DELETE /api/audits/[id]` – Delete audit

**User Settings:**
- [ ] `GET /api/user/settings` – Fetch user preferences
- [ ] `POST /api/user/settings` – Update brand colors & preferences
- [ ] `GET /api/styles` – List available style presets

**Error Handling:**
- [ ] Add global error middleware
- [ ] Implement retry logic for Gemini API calls
- [ ] User-friendly error messages

**Deliverables:**
- All API route handlers
- Input/output validation schemas
- Error handling middleware

---

### **Phase 2G: Background Job Processing (Days 26–28)**

**Tasks:**
- [ ] Implement async analysis execution:
  - Option 1 (MVP Simple): Inline processing in `POST /api/audits` with timeouts
  - Option 2 (Scalable): Vercel Functions / Bull Queue / Temporal
- [ ] Add status polling for frontend:
  - `GET /api/audits/[id]/status` – Quick status check
- [ ] Implement timeout and failure handling
- [ ] Add logging for debugging

**Deliverables:**
- Async execution pattern
- Status polling mechanism
- Error recovery logic

---

### **Phase 2H: Testing & Quality Assurance (Days 29–33)**

**Unit Tests:**
- [ ] Analysis service (text extraction, color parsing)
- [ ] Suggestion generation logic
- [ ] Contrast calculation functions
- [ ] CSS generator

**Integration Tests:**
- [ ] Auth flow (register → login → protected route)
- [ ] Audit creation flow
- [ ] Gemini API integration

**E2E Tests:**
- [ ] Complete user journey:
  - Register new account
  - Upload screenshot
  - Wait for analysis
  - View results
  - Change style preset

**Performance Testing:**
- [ ] Analyze single screenshot: target < 15 seconds
- [ ] Database query optimization
- [ ] API response time monitoring

**Security Testing:**
- [ ] Password validation
- [ ] File upload validation
- [ ] Protected route enforcement
- [ ] Input sanitization

**Deliverables:**
- Test suite with >70% coverage
- Performance benchmarks
- Security audit report

---

### **Phase 2I: Documentation & Deployment (Days 34–35)**

**Tasks:**
- [ ] Document API endpoints (OpenAPI/Swagger spec)
- [ ] Write backend setup guide (local dev + production)
- [ ] Document Gemini prompt structure and customization
- [ ] Create environment variable reference
- [ ] Deploy to production on Vercel
- [ ] Configure MongoDB Atlas for production
- [ ] Set up monitoring and logging

**Deliverables:**
- API documentation
- Deployment guide
- Production environment setup

---

## 4. Key Services & Modules

### 4.1 Analysis Service (`lib/analysis/index.ts`)

```typescript
interface RawAnalysis {
  textElements: TextElement[];
  colorPalette: string[];
  issues: AnalysisIssue[];
  wcagViolations: WCAGViolation[];
}

export async function analyzeScreenshot(
  imageUrl: string,
  options?: AnalysisOptions
): Promise<RawAnalysis> {
  // 1. Fetch image
  // 2. Send to Gemini
  // 3. Parse response
  // 4. Return structured analysis
}
```

### 4.2 LLM Service (`lib/llm/gemini.ts`)

```typescript
export async function generateSuggestions(
  rawAnalysis: RawAnalysis,
  styleChoice: "default" | "modern" | "brand",
  brandColors?: BrandColors
): Promise<Suggestions> {
  // Build prompt based on style
  // Call Gemini API
  // Parse and return suggestions
}
```

### 4.3 CSS Generator (`lib/css/generator.ts`)

```typescript
export function generateTailwindCSS(
  suggestions: Suggestions,
  styleChoice: string
): string {
  // Map suggestions to Tailwind classes
  // Return CSS string
}

export function generateTokens(suggestions: Suggestions): TokensJSON {
  // Generate design tokens JSON
}
```

---

## 5. Database Schema

### User Model
```typescript
{
  _id: ObjectId,
  email: String (unique),
  passwordHash: String,
  name: String,
  preferences: {
    defaultStyle: String,
    brandColors: {
      primary: String,
      secondary: String,
      background: String,
      text: String
    }
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Audit Model
```typescript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  imageUrl: String,
  url: String (optional),
  styleChoice: String,
  status: "processing" | "done" | "failed",
  rawAnalysis: Mixed, // Raw Gemini output
  resultJson: {
    issues: Array,
    suggestions: {
      copy: Array,
      colors: Object,
      css: String,
      tokens: Object
    }
  },
  createdAt: Date,
  updatedAt: Date
}
```

---

## 6. Environment Variables (Complete List)

```bash
# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/ui-tuner

# Google Gemini
GOOGLE_GEMINI_API_KEY=your_api_key_here
GOOGLE_GEMINI_MODEL=gemini-pro-vision

# File Storage
CLOUDINARY_NAME=your_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
# OR S3
AWS_S3_BUCKET=bucket_name
AWS_ACCESS_KEY_ID=key
AWS_SECRET_ACCESS_KEY=secret

# Authentication
JWT_SECRET=your_secret_key
NEXTAUTH_SECRET=your_secret_key
NEXTAUTH_URL=http://localhost:3000

# Application
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://ui-tuner.vercel.app
```

---

## 7. Implementation Timeline

| Phase | Duration | Start Date | End Date |
|-------|----------|-----------|----------|
| 2A: Infrastructure & DB | 3 days | Day 1 | Day 3 |
| 2B: Authentication | 3 days | Day 4 | Day 6 |
| 2C: File Upload | 3 days | Day 7 | Day 9 |
| 2D: Image Analysis | 6 days | Day 10 | Day 15 |
| 2E: Suggestions Engine | 5 days | Day 16 | Day 20 |
| 2F: API Routes | 5 days | Day 21 | Day 25 |
| 2G: Background Jobs | 3 days | Day 26 | Day 28 |
| 2H: Testing & QA | 5 days | Day 29 | Day 33 |
| 2I: Docs & Deployment | 2 days | Day 34 | Day 35 |
| **Total** | **35 days** | | |

---

## 8. Quality Checklist

- [ ] All API endpoints return proper status codes (200, 201, 400, 401, 404, 500)
- [ ] Error messages are user-friendly and logged server-side
- [ ] Input validation on all POST/PUT endpoints
- [ ] Protected routes require valid authentication
- [ ] File uploads validated (type, size, malware scan if needed)
- [ ] Gemini API calls have timeout and retry logic
- [ ] Database queries are indexed for performance
- [ ] Passwords never logged or exposed
- [ ] CORS configured properly if frontend is separate domain
- [ ] Rate limiting on auth and upload endpoints
- [ ] Response times monitored and logged
- [ ] Error recovery tested (Gemini timeout, storage failure, etc.)

---

## 9. Success Metrics

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Audit completion time | < 15 seconds | End-to-end from upload to results |
| API response time | < 500ms (excluding Gemini) | Performance monitoring |
| Error rate | < 0.5% | Error tracking dashboard |
| User satisfaction | > 4.5/5 | Post-use survey |
| Uptime | 99.9% | Uptime monitoring service |

---

## 10. Post-Launch Enhancements

- [ ] Batch processing (multiple screenshots at once)
- [ ] WebSocket for real-time status updates
- [ ] Advanced style presets (3D, minimalist, dark mode, etc.)
- [ ] Team collaboration features
- [ ] URL-based audits (not just screenshots)
- [ ] History and versioning for audits
- [ ] Export as Figma component
- [ ] API quota management for users

---

## 11. Support & Troubleshooting

### Common Issues:

**Gemini API Rate Limits:**
- Implement exponential backoff
- Add request queuing
- Monitor quota usage

**Large Image Processing:**
- Compress images before sending to Gemini
- Implement image size validation
- Suggest user resize screenshots

**Storage Failures:**
- Retry mechanism with exponential backoff
- Fallback storage location
- User notification

---

## Notes

- **Gemini API Transition**: Google's Gemini API replaces OpenAI with superior vision capabilities and better cost efficiency for this use case.
- **Timeline assumes**: Full-time development, no blockers, team of 1–2 developers
- **Scalability**: Design is built for horizontal scaling with background job processing
- **Security**: All sensitive data encrypted; passwords hashed with bcrypt; API keys in environment variables only

---

**Last Updated:** January 11, 2026  
**Status:** Ready for Backend Implementation Phase