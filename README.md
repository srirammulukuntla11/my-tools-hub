# My Tools Hub

A personal, full-stack tools and prompts directory where the owner can organize, quickly access, and publicly showcase developer tools, AI agents, automations, web applications, and reusable AI prompts.

## Features

### Public Directory
- **Tools & Prompts Switcher:** Switch seamlessly at the top of the home directory between **Tools** (web apps & utilities) and **Prompts** (reusable AI prompt workflows).
- **Published-only showcase:** Visitors only see tools and prompts marked as published.
- **Search & Category Filtering:** Case-insensitive search (`Ctrl+K` / `/` shortcut) combined with dynamic category filter pills with live counts for both Tools and Prompts.
- **Prompt Copying & Usage Details:** One-click **Copy Prompt** button on prompt cards/rows, plus an **Info** modal showing full **How to Use** instructions and the complete prompt template.
- **Card & List Layouts:** Switch seamlessly between a responsive card grid and a compact list view, plus sorting (`Newest` / `Name A–Z`).
- **Light & Dark Themes:** Consistent light/dark theming across all public and admin pages, persisted in `localStorage`.
- **Direct Links & Logos:** Open live applications in a new tab (`rel="noopener noreferrer"`), with optional GitHub repository links and optional custom logos for both Tools and Prompts.
- **Graceful States:** Loading skeletons, empty states, no-match states, and API error recovery.

### Private Admin Dashboard
- **Secure Authentication:** Single-owner login backed by bcrypt password hashing, `httpOnly` JWT session cookies, CSRF token validation, and login rate limiting.
- **Tools & Prompts Management:** Two-tab Admin Console (**Tools** | **Prompts**) to add, edit, delete (with confirmation), and publish/unpublish entries, including optional logo upload (auto-resized PNG/SVG).
- **Client & Server Validation:** Validates required fields, logo uploads, and ensures URLs use `http://` or `https://`.

## Technology Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Lucide Icons
- **Backend:** Node.js, Express.js, Helmet, CORS, Express Rate Limit
- **Database:** MongoDB Atlas with Mongoose
- **Testing:** Vitest, Supertest, MongoDB Memory Server
- **Deployment:** Vercel (Frontend) + Render (Backend) + MongoDB Atlas (Database)

## Project Structure

```text
my-tools-hub/
├── client/                     # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/         # Navbar, SearchBar, CategoryFilter, ViewToggle, ToolCard, PromptCard, ToolForm, PromptForm, AdminPromptsPanel, etc.
│   │   ├── constants/          # Supported tool/prompt categories and badge styles
│   │   ├── context/            # ThemeContext, AuthContext
│   │   ├── pages/              # Home, Prompts, AdminLogin, AdminDashboard
│   │   ├── services/           # API client with CSRF and credential handling
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vercel.json             # SPA routing rewrite for Vercel
│   └── package.json
├── server/                     # Node.js + Express backend
│   ├── src/
│   │   ├── config/db.js        # MongoDB connection
│   │   ├── controllers/        # authController, toolController, promptController
│   │   ├── middleware/         # requireAdmin (JWT + CSRF), errorHandler
│   │   ├── models/             # Tool.js, PromptTool.js
│   │   ├── routes/             # publicRoutes, authRoutes, adminRoutes
│   │   ├── utils/              # validation, hashPassword CLI
│   │   ├── app.js              # Express app setup
│   │   └── server.js           # Entry point
│   ├── tests/api.test.js       # Integration test suite
│   └── package.json
├── .env.example                # Safe environment variable template
├── .gitignore
├── render.yaml                 # Render deployment blueprint
└── README.md
```

## Local Installation

### Prerequisites
- Node.js v18+ (tested on Node v24)
- npm v9+
- A MongoDB Atlas cluster (or local MongoDB instance)

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd my-tools-hub

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Generate an Admin Password Hash

From the `server/` directory, run:

```bash
npm run hash-password -- "YourStrongPasswordHere"
```

Copy the generated `$2b$12$...` hash.

### 3. Configure Environment Variables

Create `server/.env` based on `.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/my-tools-hub?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD_HASH=$2b$12$your_generated_bcrypt_hash
JWT_SECRET=a_long_random_secret_at_least_32_characters
```

*(Optional)* Create `client/.env` if your API runs on a different URL than `http://localhost:5000`:

```env
VITE_API_URL=http://localhost:5000
```

> **Note:** In local development, `client/vite.config.js` proxies `/api` requests to `http://localhost:5000`, so `VITE_API_URL` can be left unset locally if both run on default ports.

## Running Locally

Start the backend (in `server/`):

```bash
npm run dev
```

Start the frontend (in `client/`):

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## Testing

Run the backend integration tests (uses `mongodb-memory-server`, no external DB required):

```bash
cd server
npm test
```

Run frontend linting and production build verification:

```bash
cd client
npm run lint
npm run build
```

## Deployment Instructions

### 1. Database (MongoDB Atlas)
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (or `0.0.0.0/0` for Render's dynamic IPs).
3. Copy your connection string into `MONGODB_URI`.

### 2. Backend (Render)
1. Create a new **Web Service** on [Render](https://render.com) connected to your GitHub repository.
2. Set **Root Directory** to `server`.
3. **Build Command:** `npm install`
4. **Start Command:** `npm start`
5. Add Environment Variables:
   - `NODE_ENV=production`
   - `MONGODB_URI`
   - `CLIENT_URL` (your Vercel URL, e.g. `https://my-tools-hub.vercel.app`)
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD_HASH`
   - `JWT_SECRET` (random 32+ character string)
6. Deploy and verify `https://<your-render-url>/api/health` returns `{"status":"ok","database":"connected"}`.

### 3. Frontend (Vercel)
1. Import the repository into [Vercel](https://vercel.com).
2. Set **Root Directory** to `client`.
3. Framework preset: **Vite**.
4. Add Environment Variable:
   - `VITE_API_URL=https://<your-render-url>` (no trailing slash)
5. Deploy. Ensure `CLIENT_URL` on Render matches your exact Vercel production URL so CORS and `SameSite=None; Secure` cookies work properly.
