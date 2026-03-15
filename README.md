# MailCraft AI - AI Cold Email Generator

MailCraft AI is a premium, AI-powered cold email generation tool that helps freelancers and sales professionals create highly personalized, conversion-optimized email sequences in seconds.

## 🚀 Features

- **AI-Powered Personalization**: Leveraging Claude 3.5 Sonnet to generate context-aware cold emails.
- **Sequence Generation**: Get a full sequence of a father email and 3 follow-ups with one click.
- **Premium UI/UX**: Modern glassmorphism design with smooth animations and responsive layouts.
- **Usage Tracking**: Monthly generation limits (50/mo) for free-tier sustainability.
- **History & Management**: Save and organize your best-performing emails.
- **Security**: JWT-based authentication with secure cookie handling and password encryption.

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Framer Motion, Tailwind CSS (Custom System), React Query, Zustand.
- **Backend**: Node.js, Express, MongoDB (Mongoose), Zod, JWT.
- **AI**: Anthropic Claude API.
- **Testing**: Jest, Supertest.

## 📦 Setup & Installation

### Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas)
- Anthropic API Key

### Backend Setup
1. `cd server`
2. `npm install`
3. Create a `.env` file based on the environment variables section below.
4. `npm start` or `npm run dev`

### Frontend Setup
1. `cd client`
2. `npm install`
3. Create a `.env` file with `VITE_API_URL=http://localhost:5000`.
4. `npm run dev`

## 🌍 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_uri
JWT_ACCESS_SECRET=your_32_char_long_secret
JWT_REFRESH_SECRET=another_32_char_long_secret

# AI Providers (At least one required)
CLAUDE_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=your_gemini_key

CLIENT_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000
```

## 🧪 Testing
Run backend unit tests:
```bash
cd server
npm run test
```

## 🚢 Deployment

### Backend (Railway)
1. Connect GitHub repo to Railway.
2. Set service to `server`.
3. Configure all env variables in the Railway dashboard.

### Frontend (Vercel)
1. Connect GitHub repo to Vercel.
2. Set build command: `npm run build`.
3. Set output directory: `dist`.
4. Set `VITE_API_URL` to your Railway production URL.

