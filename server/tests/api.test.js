import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Tool } from '../src/models/Tool.js';
import { PromptTool } from '../src/models/PromptTool.js';

let mongoServer;
let app;

const TEST_ADMIN_EMAIL = 'owner@mytoolshub.dev';
const TEST_ADMIN_PASSWORD = 'StrongTestPassword!123';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.ADMIN_EMAIL = TEST_ADMIN_EMAIL;
  process.env.ADMIN_PASSWORD_HASH = bcrypt.hashSync(TEST_ADMIN_PASSWORD, 4);
  process.env.JWT_SECRET = 'test-jwt-secret-key-at-least-32-characters-long';
  process.env.CLIENT_URL = 'http://localhost:5173';

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  app = createApp();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Tool.deleteMany({});
  await PromptTool.deleteMany({});
});

async function loginAsAdmin() {
  const agent = request.agent(app);
  const res = await agent
    .post('/api/auth/login')
    .send({ email: TEST_ADMIN_EMAIL, password: TEST_ADMIN_PASSWORD });

  expect(res.status).toBe(200);
  expect(res.body.authenticated).toBe(true);
  expect(res.body.csrfToken).toBeTruthy();
  return { agent, csrfToken: res.body.csrfToken };
}

describe('My Tools Hub API', () => {
  it('returns health status when DB is connected', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });

  it('rejects unauthenticated access to all admin endpoints', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    expect((await request(app).get('/api/admin/tools')).status).toBe(401);
    expect((await request(app).post('/api/admin/tools').send({})).status).toBe(401);
    expect((await request(app).put(`/api/admin/tools/${fakeId}`).send({})).status).toBe(401);
    expect((await request(app).delete(`/api/admin/tools/${fakeId}`)).status).toBe(401);
    expect((await request(app).patch(`/api/admin/tools/${fakeId}/publish`).send({})).status).toBe(401);
  });

  it('rejects invalid login credentials with generic error', async () => {
    const wrongPass = await request(app)
      .post('/api/auth/login')
      .send({ email: TEST_ADMIN_EMAIL, password: 'WrongPassword' });
    expect(wrongPass.status).toBe(401);
    expect(wrongPass.body.error).toBe('Invalid credentials.');

    const wrongEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: TEST_ADMIN_PASSWORD });
    expect(wrongEmail.status).toBe(401);
    expect(wrongEmail.body.error).toBe('Invalid credentials.');
  });

  it('enforces CSRF protection on admin write requests', async () => {
    const { agent } = await loginAsAdmin();

    const noCsrf = await agent.post('/api/admin/tools').send({
      name: 'Test Tool',
      description: 'A valid tool description',
      category: 'Developer Tools',
      liveUrl: 'https://example.com',
      isPublished: true,
    });

    expect(noCsrf.status).toBe(403);
    expect(noCsrf.body.error).toMatch(/CSRF/i);
  });

  it('validates required fields and rejects unsafe/invalid URLs', async () => {
    const { agent, csrfToken } = await loginAsAdmin();

    const invalidPayload = await agent
      .post('/api/admin/tools')
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: '',
        description: 'abc',
        category: '',
        liveUrl: 'javascript:alert(1)',
        githubUrl: 'not-a-url',
        logoUrl: 'javascript:alert(1)',
      });

    expect(invalidPayload.status).toBe(400);
    expect(invalidPayload.body.details).toHaveProperty('name');
    expect(invalidPayload.body.details).toHaveProperty('description');
    expect(invalidPayload.body.details).toHaveProperty('category');
    expect(invalidPayload.body.details).toHaveProperty('liveUrl');
    expect(invalidPayload.body.details).toHaveProperty('githubUrl');
    expect(invalidPayload.body.details).toHaveProperty('logoUrl');
  });

  it('supports full CRUD, publish/unpublish visibility, search, and category filtering', async () => {
    const { agent, csrfToken } = await loginAsAdmin();

    // 1. Create an unpublished tool with a logo
    const sampleLogo =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const createRes = await agent
      .post('/api/admin/tools')
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: 'Prompt Studio',
        description: 'Interactive prompt testing workspace for LLM workflows.',
        category: 'AI Agents',
        liveUrl: 'https://prompt-studio.example.com',
        githubUrl: 'https://github.com/example/prompt-studio',
        logoUrl: sampleLogo,
        isPublished: false,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.tool.logoUrl).toBe(sampleLogo);
    const toolId = createRes.body.tool._id;

    // 2. Public API must NOT return unpublished tool
    const publicBefore = await request(app).get('/api/tools');
    expect(publicBefore.status).toBe(200);
    expect(publicBefore.body.tools).toHaveLength(0);

    // 3. Admin API MUST return unpublished tool
    const adminList = await agent.get('/api/admin/tools');
    expect(adminList.status).toBe(200);
    expect(adminList.body.tools).toHaveLength(1);

    // 4. Publish the tool
    const publishRes = await agent
      .patch(`/api/admin/tools/${toolId}/publish`)
      .set('X-CSRF-Token', csrfToken)
      .send({ isPublished: true });
    expect(publishRes.status).toBe(200);
    expect(publishRes.body.tool.isPublished).toBe(true);

    // 5. Public API now returns it (including logoUrl)
    const publicAfter = await request(app).get('/api/tools');
    expect(publicAfter.status).toBe(200);
    expect(publicAfter.body.tools).toHaveLength(1);
    expect(publicAfter.body.tools[0].name).toBe('Prompt Studio');
    expect(publicAfter.body.tools[0].logoUrl).toBe(sampleLogo);

    // 6. Search + category filtering together
    const searchMatch = await request(app).get('/api/tools?search=llm&category=AI%20Agents');
    expect(searchMatch.body.tools).toHaveLength(1);

    const searchMiss = await request(app).get('/api/tools?search=llm&category=Developer%20Tools');
    expect(searchMiss.body.tools).toHaveLength(0);

    // 7. Edit tool
    const editRes = await agent
      .put(`/api/admin/tools/${toolId}`)
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: 'Prompt Studio v2',
        description: 'Updated prompt testing workspace for LLM agents.',
        category: 'AI Agents',
        liveUrl: 'https://prompt-studio.example.com',
        githubUrl: '',
        isPublished: true,
      });
    expect(editRes.status).toBe(200);
    expect(editRes.body.tool.name).toBe('Prompt Studio v2');
    expect(editRes.body.tool.githubUrl).toBe('');

    // 8. Delete tool
    const deleteRes = await agent
      .delete(`/api/admin/tools/${toolId}`)
      .set('X-CSRF-Token', csrfToken);
    expect(deleteRes.status).toBe(200);

    const publicFinal = await request(app).get('/api/tools');
    expect(publicFinal.body.tools).toHaveLength(0);
  });

  it('clears session on logout', async () => {
    const { agent, csrfToken } = await loginAsAdmin();

    const meBefore = await agent.get('/api/auth/me');
    expect(meBefore.body.authenticated).toBe(true);

    const logoutRes = await agent
      .post('/api/auth/logout')
      .set('X-CSRF-Token', csrfToken);
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.authenticated).toBe(false);

    const meAfter = await agent.get('/api/auth/me');
    expect(meAfter.body.authenticated).toBe(false);

    const adminAfter = await agent.get('/api/admin/tools');
    expect(adminAfter.status).toBe(401);
  });

  it('supports Prompt Tools CRUD, publish visibility, and search', async () => {
    // Unauthenticated admin prompt endpoint rejected
    expect((await request(app).get('/api/admin/prompts')).status).toBe(401);

    const { agent, csrfToken } = await loginAsAdmin();

    // Validation check
    const badPrompt = await agent
      .post('/api/admin/prompts')
      .set('X-CSRF-Token', csrfToken)
      .send({ title: '', description: 'ok', category: 'Invalid', howToUse: 'short', promptText: 'short' });
    expect(badPrompt.status).toBe(400);
    expect(badPrompt.body.details).toHaveProperty('title');
    expect(badPrompt.body.details).toHaveProperty('howToUse');
    expect(badPrompt.body.details).toHaveProperty('promptText');

    // Create unpublished prompt with logoUrl
    const sampleLogo =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const createRes = await agent
      .post('/api/admin/prompts')
      .set('X-CSRF-Token', csrfToken)
      .send({
        title: '1-Page Resume Tailor',
        description: 'Tailor a 1-page resume to a JD with top 3 matching GitHub projects.',
        category: 'Career & Resume',
        howToUse: 'Attach your 1-page resume PDF, paste the target Role, Job Description, and GitHub link.',
        promptText: 'Act as a senior technical recruiter. Review my attached 1-page resume PDF, target role, JD, and GitHub URL...',
        logoUrl: sampleLogo,
        isPublished: false,
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.prompt.logoUrl).toBe(sampleLogo);
    const promptId = createRes.body.prompt._id;

    // Hidden publicly while unpublished
    const pubBefore = await request(app).get('/api/prompts');
    expect(pubBefore.status).toBe(200);
    expect(pubBefore.body.prompts).toHaveLength(0);

    // Publish it
    const pubToggle = await agent
      .patch(`/api/admin/prompts/${promptId}/publish`)
      .set('X-CSRF-Token', csrfToken)
      .send({ isPublished: true });
    expect(pubToggle.status).toBe(200);
    expect(pubToggle.body.prompt.isPublished).toBe(true);

    // Visible publicly & searchable
    const pubSearch = await request(app).get('/api/prompts?search=resume');
    expect(pubSearch.status).toBe(200);
    expect(pubSearch.body.prompts).toHaveLength(1);
    expect(pubSearch.body.prompts[0].title).toBe('1-Page Resume Tailor');

    // Delete it
    const delRes = await agent
      .delete(`/api/admin/prompts/${promptId}`)
      .set('X-CSRF-Token', csrfToken);
    expect(delRes.status).toBe(200);
  });
});
