# 🚀 AI Cold Email Generator — Full-Stack Vibe Coding Prompt
### MERN Stack · JWT Auth · Claude AI · Vercel + Railway Deployment

---

## 🧠 Project Overview

Build a **production-ready, General SaaS AI Cold Email Generator** that enables any user — founder, recruiter, salesperson, or freelancer — to craft hyper-personalized cold emails in seconds using AI. The platform will support **user authentication**, **AI-powered email generation**, **subject line suggestions**, **tone selectors**, and **automated follow-up sequences**, all wrapped in a polished, responsive SaaS UI.

This is a full-stack MERN application integrated with the **Anthropic Claude API** (or OpenAI GPT-4) for intelligent content generation, deployed on **Vercel (frontend)** and **Railway or Render (backend + MongoDB)**.

---

## 🎯 Problem Statement

Cold outreach is time-consuming and generic. Most salespeople and founders spend 30+ minutes crafting a single email, only to get a 2% reply rate because it sounds templated. This platform solves that by using AI to:

- Auto-generate **context-aware, personalized cold emails** from minimal input
- Suggest **high-converting subject lines**
- Adapt **tone and style** to the recipient's role and industry
- Build **multi-step follow-up sequences** automatically

---

## 👥 Target Users

- **SaaS founders** doing outbound sales
- **Freelancers** pitching clients
- **Sales & marketing teams** running campaigns
- **Recruiters** sourcing candidates
- **Agency owners** doing lead gen

---

## ✅ Functional Requirements

### 🔐 Authentication & User Management
- User **registration** with email + password
- User **login** with JWT access tokens (short-lived, 15 min) + refresh tokens (7 days, stored in httpOnly cookies)
- **Logout** with token invalidation
- **Password reset** via email (Nodemailer + token link)
- Protected routes on both frontend and backend
- User profile page: update name, email, AI preferences

### ✉️ Core Email Generator
- **Input Form** capturing:
  - Your name & company
  - Your product/service/offer (1–3 sentences)
  - Recipient's name, company, job title, industry
  - Goal of the email (book a call, share a resource, ask for feedback, etc.)
  - Optional: LinkedIn URL or company description for deeper personalization
- **Generate Button** triggers AI API call
- AI returns:
  - Full email body (150–250 words)
  - 3 alternative subject line options
  - Tone-appropriate opener and CTA
- **Editable output area** — user can tweak before copying/saving
- **Copy to Clipboard** button
- **Regenerate** button with loading skeleton animation
- **Save email** to user's history (stored in MongoDB)

### 🎨 Tone & Style Selector
- Dropdown or toggle pills for tone:
  - `Formal & Professional`
  - `Conversational & Friendly`
  - `Bold & Direct`
  - `Empathetic & Soft`
  - `Humorous & Witty`
- Tone choice is passed to AI prompt as a constraint
- Visual indicator showing currently selected tone

### 📬 AI Subject Line Suggestions
- After generating the email, display **3 ranked subject line options**
- Each option labeled: `High Open Rate`, `Curiosity-Driven`, `Direct`
- One-click to **swap subject line** into a copyable preview card
- AI explains briefly *why* each subject line works (tooltip or expandable note)

### 🔁 Follow-Up Email Sequences
- After the initial email is generated, user can click **"Generate Follow-Up Sequence"**
- AI generates a **3-email follow-up drip**:
  - **Follow-up #1**: 3 days later — gentle nudge + value add
  - **Follow-up #2**: 7 days later — social proof / case study angle
  - **Follow-up #3**: 14 days later — breakup email / final CTA
- Each follow-up is editable, copyable, and saveable
- Full sequence can be **downloaded as a `.txt` or `.docx` file**

### 📁 Email History & Dashboard
- User dashboard showing all saved emails
- Filterable by: date created, tone used, goal type
- Each card shows: subject line preview, recipient name, company, date
- Click to **expand** full email in a modal
- **Delete** or **duplicate** any saved email
- **Usage counter**: show how many emails generated this month (prep for future billing)

### ⚙️ Settings Page
- Update display name + email
- Change password
- Select **default tone** preference
- Select **default email goal** (e.g., always "book a call")
- Delete account (with confirmation dialog)

---

## 🛠 Tech Stack

### Frontend — React (Vite)
- **React 18** with Vite for fast dev/build
- **React Router v6** for client-side routing
- **TailwindCSS** for utility-first styling
- **shadcn/ui** for accessible, beautiful UI components (Dialog, Dropdown, Toast, etc.)
- **React Hook Form + Zod** for form validation
- **Axios** with interceptors for API calls + auto token refresh
- **Zustand** for lightweight global state (auth user, email history)
- **React Query (TanStack Query)** for server state, caching, and refetch
- **Framer Motion** for micro-animations and page transitions
- **Lucide React** for icons
- **React Hot Toast** for notifications

### Backend — Node.js + Express
- **Node.js 20+** with ES Modules
- **Express.js** RESTful API
- **MongoDB** via **Mongoose ODM**
- **JWT** (jsonwebtoken) for access + refresh tokens
- **bcryptjs** for password hashing
- **Nodemailer** for password reset emails
- **Express Rate Limiter** to throttle AI endpoints (prevent abuse)
- **Helmet + CORS** for security headers
- **Morgan** for request logging
- **dotenv** for environment config
- **Zod** for server-side input validation

### AI Integration
- **Anthropic Claude API** (`claude-sonnet-4-20250514`) as the primary AI engine
- Alternatively: **OpenAI GPT-4o** as fallback
- Structured prompt engineering with:
  - System prompt defining the email writing assistant persona
  - Dynamic user prompt assembled from form inputs
  - Temperature: 0.75 for creative but controlled output
  - Max tokens: 1200 per generation
- AI responses parsed and structured before returning to frontend

### Database — MongoDB Atlas
- **Users** collection: auth data, preferences, refresh tokens
- **Emails** collection: generated emails linked to user, tone, goal, follow-ups
- **UsageLogs** collection: track generations per user per month (for future metering)
- Indexes on `userId`, `createdAt` for fast queries

### Deployment
- **Frontend**: Vercel — auto-deploys from `main` branch
- **Backend + DB**: Railway (Node.js service + MongoDB plugin) or Render (free tier)
- **Environment Variables**: managed per service in Vercel dashboard and Railway settings
- **CORS**: configured to allow only the Vercel frontend domain in production

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────┐
│              VERCEL (Frontend)               │
│  React + Vite + TailwindCSS + shadcn/ui      │
│  ┌──────────────┐  ┌────────────────────┐   │
│  │  Auth Pages  │  │  Generator Page    │   │
│  │  Login/Reg   │  │  Form + Output     │   │
│  └──────────────┘  └────────────────────┘   │
│  ┌───────────────────────────────────────┐  │
│  │  Dashboard · History · Settings       │  │
│  └───────────────────────────────────────┘  │
└─────────────────────┬───────────────────────┘
                      │ HTTPS (Axios + JWT)
┌─────────────────────▼───────────────────────┐
│           RAILWAY (Backend API)              │
│  Node.js + Express REST API                  │
│  ┌────────────┐  ┌────────────────────────┐  │
│  │ /auth      │  │ /emails                │  │
│  │ register   │  │ generate (AI call)     │  │
│  │ login      │  │ save / list / delete   │  │
│  │ refresh    │  │ follow-up sequence     │  │
│  │ logout     │  └────────────────────────┘  │
│  └────────────┘  ┌────────────────────────┐  │
│                  │ /users                 │  │
│                  │ profile · settings     │  │
│                  └────────────────────────┘  │
└─────────────┬──────────────┬────────────────┘
              │              │
┌─────────────▼──┐    ┌──────▼──────────────┐
│  MongoDB Atlas │    │  Claude / OpenAI API │
│  (Railway DB)  │    │  (AI generation)     │
└────────────────┘    └─────────────────────┘
```

---

## 📁 Folder Structure

```
ai-cold-email-generator/
├── client/                          # React frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── api/                     # Axios instance + API calls
│   │   │   ├── axiosClient.js
│   │   │   ├── authApi.js
│   │   │   └── emailApi.js
│   │   ├── components/
│   │   │   ├── ui/                  # Reusable shadcn-like components
│   │   │   ├── EmailForm.jsx        # Main generation form
│   │   │   ├── EmailOutput.jsx      # Generated email display
│   │   │   ├── SubjectLinePicker.jsx
│   │   │   ├── ToneSelector.jsx
│   │   │   ├── FollowUpSequence.jsx
│   │   │   ├── EmailHistoryCard.jsx
│   │   │   └── Navbar.jsx
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Generator.jsx        # Main app page
│   │   │   ├── Dashboard.jsx
│   │   │   └── Settings.jsx
│   │   ├── store/                   # Zustand stores
│   │   │   ├── authStore.js
│   │   │   └── emailStore.js
│   │   ├── hooks/                   # Custom React hooks
│   │   │   ├── useGenerateEmail.js
│   │   │   └── useEmailHistory.js
│   │   ├── utils/
│   │   │   ├── validators.js        # Zod schemas
│   │   │   └── helpers.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                          # Express backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                # MongoDB connection
│   │   │   └── env.js               # Environment validation
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── emailController.js
│   │   │   └── userController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js    # JWT verification
│   │   │   ├── rateLimiter.js
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Email.js
│   │   │   └── UsageLog.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── emailRoutes.js
│   │   │   └── userRoutes.js
│   │   ├── services/
│   │   │   ├── aiService.js         # Claude/OpenAI integration
│   │   │   ├── promptBuilder.js     # Prompt engineering logic
│   │   │   └── emailService.js      # Business logic
│   │   └── app.js
│   ├── server.js
│   └── package.json
│
├── .env.example
├── .gitignore
└── README.md
```

---

## 🗓 Development Roadmap

### Week 1 — Foundation & Auth
**Day 1–2: Project Setup**
- Init Vite React app + Tailwind + shadcn/ui
- Init Express server with ES Modules
- Connect MongoDB Atlas via Mongoose
- Set up `.env` files and validate with Zod

**Day 3–4: Auth System**
- Build `User` Mongoose model with bcrypt password hashing
- Implement `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/refresh`
- JWT access + refresh token strategy (httpOnly cookie for refresh)
- Build Login + Register pages with React Hook Form + Zod validation
- Axios interceptor for auto token refresh on 401

**Day 5–7: Protected Routes + Layout**
- JWT middleware on Express for protected routes
- Zustand auth store with `useAuthStore` hook
- Protected route wrapper in React Router
- Navbar with user avatar + logout
- Password reset flow (Nodemailer)

---

### Week 2 — Core AI Generator
**Day 8–9: Prompt Engineering + AI Service**
- Build `promptBuilder.js` — assembles dynamic prompt from user inputs
- Build `aiService.js` — calls Claude API, parses structured response
- Design system prompt for the AI persona ("world-class cold email copywriter")
- Test prompt variations for quality output
- Implement rate limiting on `/emails/generate` (10 req/hour per user)

**Day 10–11: Email Generation UI**
- Build `EmailForm.jsx` with all input fields
- Build `ToneSelector.jsx` as interactive pill buttons
- Build `EmailOutput.jsx` with editable textarea + copy button
- Loading skeleton animation during AI generation
- Error handling (rate limit, API failure, validation errors)

**Day 12–13: Subject Lines + Tone**
- After email generation, fetch 3 subject line suggestions in the same API call
- Build `SubjectLinePicker.jsx` — ranked cards with labels
- One-click swap subject line into clipboard-ready format
- Wire tone selector into prompt builder

**Day 14: Save Emails**
- `Email` Mongoose model
- POST `/emails` to save generated email to user account
- Build `useEmailHistory` hook with React Query
- Toast notification on save

---

### Week 3 — Follow-Ups, Dashboard & Polish
**Day 15–16: Follow-Up Sequences**
- Add "Generate Follow-Up Sequence" button to output panel
- Build dedicated prompt for 3-email drip series
- Build `FollowUpSequence.jsx` with tabbed or accordion display
- Download sequence as `.txt` file (client-side)

**Day 17–18: Dashboard & History**
- GET `/emails` — list all user's saved emails with pagination
- Build `Dashboard.jsx` with email history cards
- Filter by tone, goal, date
- Modal to expand full email
- Delete email functionality

**Day 19–20: Settings Page**
- GET/PUT `/users/me` for profile updates
- Settings form: name, email, default tone, default goal
- Change password flow
- Delete account with confirmation dialog

**Day 21: UI/UX Polish**
- Framer Motion page transitions
- Responsive mobile layout
- Empty states, loading states, error boundaries
- Accessibility audit (keyboard nav, ARIA labels)
- Landing page with feature highlights + CTA

---

### Week 4 — Deployment & QA
**Day 22–23: Deployment**
- Deploy backend to **Railway** (Node.js service + MongoDB)
- Set all environment variables in Railway dashboard
- Deploy frontend to **Vercel** — connect GitHub repo, set `VITE_API_URL`
- Configure CORS on Express to allow Vercel domain only
- Test end-to-end in production

**Day 24–25: Testing & Bug Fixes**
- Unit test `promptBuilder.js` and `aiService.js`
- Test auth flow end-to-end (register → login → generate → save → logout)
- Test token refresh logic
- Fix CORS, cookie, and env variable issues

**Day 26–28: Final Polish**
- Add `UsageLog` tracking (count generations per user per month)
- Display usage counter on dashboard ("12 / 50 emails used this month")
- Write README with setup instructions
- Record a short demo video / screenshots for portfolio

---

## 🔒 Security Considerations

- **Passwords**: bcrypt with salt rounds 12
- **JWT**: Short-lived access tokens (15 min), refresh tokens in httpOnly + Secure + SameSite=Strict cookies
- **Input Sanitization**: Zod validation on all endpoints, trim/escape user inputs before passing to AI
- **Rate Limiting**: Express rate limiter on auth routes (5 req/min) and AI routes (10 req/hour per user)
- **Helmet.js**: Sets secure HTTP headers
- **CORS**: Whitelist only production frontend domain
- **API Keys**: Never expose Claude/OpenAI API keys to frontend — all AI calls go through the backend
- **Prompt Injection**: Sanitize user inputs before injecting into AI prompts (strip markdown, special characters)

---

## 🤖 AI Prompt Engineering Guide

### System Prompt (store in `promptBuilder.js`):
```
You are an elite cold email copywriter with 10+ years of experience writing emails that get replies. 
You write concise, personalized, value-first cold emails. You never use clichés like "I hope this finds you well" or "I wanted to reach out."
You always lead with a specific, relevant observation about the recipient.
Output ONLY valid JSON with the structure: { "subject": "...", "body": "...", "subjectAlternatives": ["...", "...", "..."] }
```

### Dynamic User Prompt Template:
```
Write a cold email with the following details:

SENDER: {{senderName}} from {{senderCompany}}
OFFER: {{senderOffer}}
RECIPIENT: {{recipientName}}, {{recipientTitle}} at {{recipientCompany}} ({{recipientIndustry}})
GOAL: {{emailGoal}}
TONE: {{tone}}
{{#if recipientContext}}EXTRA CONTEXT: {{recipientContext}}{{/if}}

Requirements:
- Subject line: 6–9 words, curiosity-driven or benefit-led
- Opening: specific, personalized observation (not generic)
- Body: 3–4 short paragraphs, 150–200 words total
- CTA: one clear, low-friction ask
- No buzzwords, no fluff, no "I hope this finds you well"
```

---

## 📊 MongoDB Schemas

### User Schema
```javascript
{
  name: String,
  email: { type: String, unique: true },
  passwordHash: String,
  refreshTokens: [String],        // array for multi-device
  preferences: {
    defaultTone: String,          // e.g. "conversational"
    defaultGoal: String,          // e.g. "book_a_call"
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Email Schema
```javascript
{
  userId: ObjectId (ref: User),
  recipientName: String,
  recipientCompany: String,
  recipientTitle: String,
  tone: String,
  goal: String,
  subject: String,
  body: String,
  followUpSequence: [
    { step: Number, sendAfterDays: Number, subject: String, body: String }
  ],
  subjectAlternatives: [String],
  createdAt: Date
}
```

### UsageLog Schema
```javascript
{
  userId: ObjectId (ref: User),
  month: String,                  // e.g. "2025-07"
  generationCount: Number,
  lastGeneratedAt: Date
}
```

---

## 🌐 API Endpoints Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | ❌ | Create new user account |
| POST | `/auth/login` | ❌ | Login, return access token |
| POST | `/auth/logout` | ✅ | Invalidate refresh token |
| POST | `/auth/refresh` | ❌ | Issue new access token via cookie |
| POST | `/auth/forgot-password` | ❌ | Send reset email |
| POST | `/auth/reset-password/:token` | ❌ | Reset password |
| GET | `/users/me` | ✅ | Get current user profile |
| PUT | `/users/me` | ✅ | Update profile/preferences |
| DELETE | `/users/me` | ✅ | Delete account |
| POST | `/emails/generate` | ✅ | Generate email via AI |
| GET | `/emails` | ✅ | List saved emails (paginated) |
| POST | `/emails` | ✅ | Save a generated email |
| DELETE | `/emails/:id` | ✅ | Delete saved email |
| POST | `/emails/:id/follow-up` | ✅ | Generate follow-up sequence |

---

## 🎨 UI Design Direction

- **Color Palette**: Dark navy/slate background (`#0F172A`) with electric indigo accents (`#6366F1`), white text, and subtle emerald success states
- **Typography**: `Sora` or `DM Sans` for headings, `Inter` for body — clean, modern SaaS feel
- **Layout**: Left sidebar nav on desktop, bottom tab bar on mobile
- **Generator Page**: Split-panel layout — form on left, live output on right (responsive stack on mobile)
- **Animations**: Subtle shimmer skeleton on AI loading, smooth accordion for follow-up sequence, fade-in for generated output
- **Component Library**: shadcn/ui for dialogs, dropdowns, toasts — customize to match brand colors
- **Empty States**: Illustrated empty states with CTAs (e.g., "No emails yet — generate your first one!")

---

## 🚀 Getting Started Commands

```bash
# Clone and setup
git clone https://github.com/yourname/ai-cold-email-generator
cd ai-cold-email-generator

# Backend
cd server
npm install
cp ../.env.example .env   # Fill in MONGO_URI, JWT_SECRET, CLAUDE_API_KEY, etc.
npm run dev               # Starts on :5000

# Frontend
cd ../client
npm install
cp .env.example .env.local  # Set VITE_API_URL=http://localhost:5000
npm run dev               # Starts on :5173
```

### Required Environment Variables

**Backend (`server/.env`)**:
```
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
CLAUDE_API_KEY=sk-ant-...
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:5173
```

**Frontend (`client/.env.local`)**:
```
VITE_API_URL=http://localhost:5000
```

---

## 🧩 Key Gotchas & Notes for the AI IDE

1. **Token Refresh Loop**: Implement refresh in Axios interceptor with a queue — prevent multiple simultaneous refresh calls when multiple requests 401 at once.
2. **AI Response Parsing**: Claude returns text; always wrap in try/catch when parsing JSON. Strip markdown code fences if present.
3. **Rate Limiter in Prod**: Use `express-rate-limit` with Redis store on Railway for distributed rate limiting (in-memory won't work across dynos).
4. **httpOnly Cookies + Vercel**: Ensure `sameSite: 'none'` and `secure: true` on cookies when frontend and backend are on different domains.
5. **Prompt Injection Defense**: Strip `\n`, `</s>`, and XML-like tags from all user inputs before injecting into the AI prompt.
6. **Mobile UX**: The split-panel generator should stack vertically on screens < 768px. Output panel scrolls independently.
7. **Optimistic UI**: When saving an email, add it to the history list optimistically before the server confirms (React Query `onMutate`).
8. **Skeleton Loading**: Show a 3-line text skeleton in the output panel while AI is generating — feels much more premium than a spinner.

---

*Generated by ps-to-prompt — ready to paste into Cursor, Windsurf, or Trae for agentic full-stack development.*
