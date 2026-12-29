# My Tools Hub — Implementation Plan

## 1. Implementation Principles

Build the smallest complete version that satisfies the SRS. Prioritize reliability, secure admin access, quick tool discovery, and a polished responsive interface. Do not add features outside the SRS without asking first.

## 2. Proposed Architecture

Use a simple client/server architecture:

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** MongoDB Atlas
- **Hosting:** Vercel (frontend) and Render (backend), subject to confirming environment variables and deployment settings.

The frontend must never connect directly to MongoDB. All database operations go through the backend API.

## 3. Suggested Project Structure

```text
my-tools-hub/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── CategoryFilter.jsx
│   │   │   ├── ViewToggle.jsx
│   │   │   ├── ThemeToggle.jsx
│   │   │   ├── ToolCard.jsx
│   │   │   ├── ToolListItem.jsx
│   │   │   └── ToolForm.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── AdminLogin.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── context/
│   │   │   └── ThemeContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── middleware/
│   │   │   └── requireAdmin.js
│   │   ├── models/
│   │   │   └── Tool.js
│   │   ├── routes/
│   │   │   ├── publicRoutes.js
│   │   │   ├── adminRoutes.js
│   │   │   └── authRoutes.js
│   │   ├── controllers/
│   │   └── app.js
│   └── package.json
├── .gitignore
├── README.md
└── .env.example
```

This is a suggested structure, not a requirement to create unnecessary empty files. Keep the implementation cohesive.

## 4. API Plan

### Public endpoints
- `GET /api/tools` — Return published tools only. Support optional `search` and `category` query parameters, or filter on the client if the collection is small.
- `GET /api/health` — Basic service health check.

### Authentication endpoints
- `POST /api/auth/login` — Verify admin credentials and establish a secure authenticated session.
- `POST /api/auth/logout` — End the session.
- `GET /api/auth/me` — Return whether the current request has a valid admin session.

### Protected admin endpoints
- `GET /api/admin/tools` — Return all tools.
- `POST /api/admin/tools` — Create a tool.
- `PUT /api/admin/tools/:id` — Update a tool.
- `DELETE /api/admin/tools/:id` — Delete a tool.
- `PATCH /api/admin/tools/:id/publish` — Publish or unpublish a tool.

Every admin endpoint must enforce authentication on the server. Validate request bodies and IDs. Apply appropriate CORS and CSRF protections for the chosen cookie/session design.

## 5. Authentication and Security

- Use a single admin account for version 1; no public registration.
- Store the admin password as a strong hash, never as plaintext.
- Use environment variables for admin credentials/hash, session secret, and MongoDB URI.
- Prefer secure, HTTP-only, same-site cookies for sessions. Configure `secure` correctly in production.
- Protect write endpoints with authentication and CSRF protection appropriate to the selected architecture.
- Do not rely on hiding admin buttons or frontend route guards as security.
- Rate-limit login attempts and return generic login errors.
- Restrict CORS to the deployed frontend origin(s).
- Never log passwords, session secrets, or database connection strings.
- Do not commit `.env` files.

If the developer must provide secrets or create a database, pause and ask for the required information. Never invent credentials or embed secrets in source code.

## 6. Public UI

- Header with My Tools Hub branding, navigation, theme toggle, and admin sign-in link.
- Short welcome/intro area.
- Search input.
- Category filter.
- Card/list toggle.
- Responsive tool grid or compact list.
- Tool card content: name, description, category, Open Tool action, and optional GitHub action.
- Open external links safely in a new tab with `rel="noopener noreferrer"`.
- Clear empty state when there are no published tools.

## 7. Admin UI

- Login screen.
- Dashboard summary kept simple (for example, total tools and published tools).
- Tool management list.
- Add/Edit form with only the agreed fields: name, description, category, live URL, optional GitHub URL, and publish status.
- Delete confirmation.
- Loading, validation, success, and error feedback.
- Sign-out action.

Do not build a complex analytics dashboard.

## 8. Build and Test Sequence

### Phase 1 — Foundation
- Initialize client and server.
- Configure Tailwind and routing.
- Connect MongoDB using environment variables.
- Add health endpoint and verify database connection.

### Phase 2 — Public directory
- Implement public tools API.
- Build public homepage.
- Add card/list layouts, search, category filter, and theme toggle.
- Test empty state and external links.

### Phase 3 — Admin and CRUD
- Implement secure authentication.
- Protect admin pages and server endpoints.
- Build add/edit/delete/publish workflows.
- Verify that unpublished tools never appear publicly.

### Phase 4 — Validation and responsive polish
- Test invalid URLs, missing fields, duplicate submissions, API failures, and database failures.
- Test desktop, tablet, and mobile layouts.
- Check keyboard access, labels, and contrast.

### Phase 5 — Deployment
- Confirm the intended hosting arrangement.
- Configure production environment variables in hosting dashboards.
- Deploy backend and verify health endpoint.
- Deploy frontend and configure API base URL and CORS.
- Test login, CRUD, public visibility, themes, search, and links on the live deployment.
- Update README with setup and deployment instructions.

## 9. Manual Test Checklist

- [ ] Homepage loads when the database contains no tools.
- [ ] Published tools appear publicly.
- [ ] Unpublished tools do not appear publicly or in public API responses.
- [ ] Search matches tool name and description.
- [ ] Category filter works.
- [ ] Search and category filter work together.
- [ ] Card/list toggle works.
- [ ] Theme toggle works on public and admin screens.
- [ ] Admin can log in with valid credentials.
- [ ] Invalid login is rejected.
- [ ] Unauthenticated users cannot call admin APIs.
- [ ] Admin can add a valid tool.
- [ ] Required fields are validated.
- [ ] Invalid live or GitHub URLs are rejected.
- [ ] Admin can edit a tool.
- [ ] Admin can delete a tool after confirmation.
- [ ] Publish/unpublish updates public visibility.
- [ ] Admin can log out.
- [ ] External links open safely.
- [ ] Layout works on desktop and mobile.
- [ ] Production deployment works with production environment variables.

## 10. Definition of Done

Do not declare completion until the application is implemented, run locally, tested against the checklist, critical issues fixed, and deployed if deployment credentials and services are available. Provide a clear completion report listing implemented features, tests performed, deployment URLs, known limitations, and any setup still required.
