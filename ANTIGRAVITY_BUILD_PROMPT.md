# Antigravity Build Prompt — My Tools Hub

You are a senior full-stack engineer. Build **My Tools Hub**, a complete, polished, responsive web application based on the accompanying `SRS.md` and `IMPLEMENTATION.md`.

## Your mission

Create one central website where the owner can keep links to all tools and projects they have created, access them quickly for daily work, and publicly showcase published tools.

The product has:
1. A public tools directory.
2. A private, secure admin dashboard for the owner.

Follow the SRS and implementation plan as the source of truth. Read both documents completely before coding.

## Mandatory workflow

Work in this order:

1. **Understand and plan**
   - Read `SRS.md` and `IMPLEMENTATION.md`.
   - Inspect the existing workspace before changing anything.
   - Summarize the architecture, pages, data model, and implementation steps.
   - Identify any required credentials or external services.
2. **Build**
   - Implement the frontend, backend, database integration, authentication, and all required features.
   - Build real working functionality, not static mockups.
3. **Test**
   - Run the application locally.
   - Test public pages, admin authentication, CRUD, publish visibility, search, filtering, layouts, themes, validation, and responsive behavior.
4. **Debug**
   - Fix errors found during testing.
   - Repeat relevant tests after fixes.
5. **Explain**
   - Explain the project structure, how the main features work, and how to run the project.
6. **Deploy only when ready**
   - Do not deploy with broken functionality.
   - Ask for any required account access, credentials, or environment variables. Never invent or expose secrets.

## Product requirements

### Public directory
- Create a professional, clean homepage branded **My Tools Hub**.
- Show published tools only.
- Each tool entry displays its name, short description, category, and an **Open Tool** link.
- Show a **GitHub** link only when a repository URL exists.
- Add search across tool name and description.
- Add category filtering with an All option.
- Search and category filtering must work together.
- Provide a toggle between card view and list view.
- Provide a toggle between light and dark themes.
- Make the experience responsive on desktop, tablet, and mobile.
- Show useful loading, empty, no-results, and error states.

### Private admin dashboard
- Provide a secure admin login for one owner account.
- Do not provide public registration.
- Protect all admin routes and all create/update/delete/publish API endpoints on the backend.
- Admin can view all tools, including unpublished tools.
- Admin can add, edit, delete, publish, and unpublish tools.
- Ask for confirmation before deletion.
- Provide clear form validation and success/error feedback.
- Use this simple tool form:
  1. Tool name — required
  2. Description — required
  3. Category — required
  4. Live application URL — required
  5. GitHub repository URL — optional
  6. Publish status — published/unpublished
- Do not add image uploads, custom tags, analytics, public accounts, ratings, or other unrequested features.

### Initial categories
- AI Agents
- n8n Automations
- AI/ML Projects
- Developer Tools
- Full Stack Applications
- Other

### Data and security
- Use React + Vite + Tailwind CSS for the frontend.
- Use Node.js + Express for the backend.
- Use MongoDB Atlas for persistence.
- Use Vercel for the frontend and Render (or a clearly justified equivalent) for the backend.
- Keep database access on the server only.
- Use environment variables for all secrets and connection strings.
- Hash the admin password.
- Use a secure session approach, preferably HTTP-only cookies, and implement appropriate CSRF protection.
- Restrict CORS to the frontend origin.
- Rate-limit login attempts.
- Validate all inputs on both client and server.
- Never expose unpublished tools in public API responses.
- Never hardcode credentials or commit `.env` files.
- If credentials, database setup, or account authorization are required, stop at that dependency and ask me clearly. Continue with other independent work where possible.

## Design direction

- Modern, minimal, professional developer-tool directory.
- Make it feel like a useful daily workspace, not a generic corporate landing page.
- Use clear typography, comfortable spacing, consistent cards, subtle borders, and restrained accent colors.
- Both light and dark themes must be fully styled, not merely invert the background.
- Card and list layouts should both be attractive and readable.
- Keep navigation obvious and avoid clutter.
- Do not use excessive gradients, animations, decorative elements, or oversized hero sections.
- Ensure accessible labels, keyboard focus states, and readable contrast.

## Quality rules

- No fake buttons or placeholder interactions.
- No hardcoded sample tools in production behavior. If demo seed data is used for local testing, clearly label it and make it easy to remove.
- Do not silently swallow API or database errors.
- Do not claim a feature works unless you have tested it.
- Keep code modular and readable without overengineering.
- Add `.env.example` with variable names and safe placeholder values only.
- Add a useful README with prerequisites, local setup, environment configuration, run commands, testing, and deployment steps.
- Ensure `.gitignore` excludes `.env`, dependencies, build outputs, and other generated files.

## Required completion report

At the end, provide a report containing:

1. Features implemented.
2. Frontend and backend structure.
3. Database model and API endpoints.
4. Authentication and security approach.
5. Exact commands to run locally.
6. Environment variables I must configure (names only; do not ask me to paste secrets into source files).
7. Tests actually run and their results.
8. Any known bugs or limitations.
9. Deployment status and live URLs, if deployed.
10. Any action still required from me.

Do not stop after generating a plan or UI mockup. Build the working application, test it, fix issues, and provide the completion report. If a required credential or external account is unavailable, explain the blocker precisely rather than pretending deployment or integration succeeded.
