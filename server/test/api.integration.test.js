import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { ALL_PERMISSIONS, ASSOCIATION_ADMIN_PERMISSIONS } from '../src/config/permissions.js';
import { env } from '../src/config/env.js';
import Association from '../src/models/Association.js';
import PlatformSettings from '../src/models/PlatformSettings.js';
import Role from '../src/models/Role.js';
import User from '../src/models/User.js';
import { AchievementProfile, Athlete, NewsArticle } from '../src/models/ContentCollections.js';

// Integration tests run against an isolated in-memory MongoDB only.
// They never connect to the configured real/production database.
env.defaultAssociationSlug = 'jharsuguda';
env.storageProvider = 'local';

const PASSWORD = 'Integration2026!';
const PNG_BYTES = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
const SVG_BYTES = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
const TEXT_BYTES = Buffer.from('plain text renamed as png');

const SECRET_DOB = '2011-03-04';
const SECRET_MEDICAL = 'PUBLICSECRET medical note canary';
const SECRET_IDENTITY = 'PUBLICSECRET identity canary';
const SECRET_GUARDIAN = 'PUBLICSECRET guardian canary';
const AUDIT_CANARY = 'AUDITSECRET medical note canary';

let mongod;
let app;
let assocA;
let assocB;
let platformRole;
let adminARole;
let limitedRole;
let auditorRole;
let achievementsOnlyRole;
let bAdminRole;
let systemRoleA;
let platformAdmin;
let adminA;
let limitedA;
let auditorA;
let achLimitedA;
let userB;
let athleteA;
let newsA;
let newsB;
const cookies = {};
const uploadedPaths = [];
let loginIpCounter = 0;

function uniqueIp() {
  loginIpCounter += 1;
  return `198.51.100.${loginIpCounter}`;
}

async function login(email, password = PASSWORD, ip = uniqueIp()) {
  return request(app)
    .post('/api/auth/login')
    .set('X-Forwarded-For', ip)
    .send({ email, password });
}

async function cookieFor(key, email) {
  const res = await login(email);
  const setCookie = res.headers['set-cookie'] || [];
  cookies[key] = setCookie.map((c) => c.split(';')[0]).join('; ');
  return cookies[key];
}

function validNewsPayload(overrides = {}) {
  return {
    category: 'Training',
    displayMonthYear: 'January 2027',
    title: `Integration news ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    shortSummary: 'Integration test news summary.',
    publicationDate: '2027-01-05',
    publicationStatus: 'Draft',
    isVisible: false,
    ...overrides
  };
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  app = createApp();

  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  assocA = await Association.create({
    slug: 'jharsuguda',
    name: 'District A Wushu Association',
    shortCode: 'DA',
    district: 'District A',
    state: 'Odisha',
    isActive: true
  });
  assocB = await Association.create({
    slug: 'other-district',
    name: 'District B Wushu Association',
    shortCode: 'DB',
    district: 'District B',
    state: 'Odisha',
    isActive: true
  });
  await PlatformSettings.create({ associationId: assocA._id });

  platformRole = await Role.create({
    name: 'Platform Admin',
    description: 'temp platform role',
    permissions: ALL_PERMISSIONS,
    isPlatformScope: true,
    isSystem: true,
    associationId: null
  });
  adminARole = await Role.create({
    name: 'District A Admin',
    description: 'temp',
    permissions: [
      ...ASSOCIATION_ADMIN_PERMISSIONS,
      'roles.view',
      'roles.create',
      'roles.edit',
      'roles.delete',
      'users.view',
      'users.create',
      'users.edit',
      'users.delete'
    ],
    isPlatformScope: false,
    associationId: assocA._id
  });
  limitedRole = await Role.create({
    name: 'News Viewer A',
    permissions: ['news.view'],
    associationId: assocA._id
  });
  auditorRole = await Role.create({
    name: 'Auditor A',
    permissions: ['audit.view'],
    associationId: assocA._id
  });
  achievementsOnlyRole = await Role.create({
    name: 'Achievements Viewer A',
    permissions: ['achievements.view'],
    associationId: assocA._id
  });
  bAdminRole = await Role.create({
    name: 'District B Admin',
    permissions: [...ASSOCIATION_ADMIN_PERMISSIONS],
    associationId: assocB._id
  });
  systemRoleA = await Role.create({
    name: 'District A System Role',
    permissions: ['news.view'],
    isSystem: true,
    associationId: assocA._id
  });

  platformAdmin = await User.create({
    name: 'Platform Admin User',
    email: 'platform@test.local',
    passwordHash,
    roleId: platformRole._id,
    associationId: null
  });
  adminA = await User.create({
    name: 'District A Admin User',
    email: 'admin-a@test.local',
    passwordHash,
    roleId: adminARole._id,
    associationId: assocA._id
  });
  limitedA = await User.create({
    name: 'Limited A User',
    email: 'limited-a@test.local',
    passwordHash,
    roleId: limitedRole._id,
    associationId: assocA._id
  });
  auditorA = await User.create({
    name: 'Auditor A User',
    email: 'auditor-a@test.local',
    passwordHash,
    roleId: auditorRole._id,
    associationId: assocA._id
  });
  achLimitedA = await User.create({
    name: 'Achievements Limited A',
    email: 'ach-limited-a@test.local',
    passwordHash,
    roleId: achievementsOnlyRole._id,
    associationId: assocA._id
  });
  userB = await User.create({
    name: 'District B Admin User',
    email: 'admin-b@test.local',
    passwordHash,
    roleId: bAdminRole._id,
    associationId: assocB._id
  });

  athleteA = await Athlete.create({
    associationId: assocA._id,
    fullName: 'Integration Athlete',
    dateOfBirth: SECRET_DOB,
    centreName: 'Integration Dojo',
    primaryDiscipline: 'Taolu',
    publishConsent: true,
    medicalNotes: SECRET_MEDICAL,
    identityDocumentNote: SECRET_IDENTITY,
    guardianContact: SECRET_GUARDIAN,
    isVisible: true
  });
  await AchievementProfile.create({
    associationId: assocA._id,
    athleteId: athleteA._id,
    primaryMedalTier: 'Gold',
    activeAchievementYears: '2026',
    achievementStory: 'Integration achievement story.',
    isVisible: true
  });
  newsA = await NewsArticle.create({
    associationId: assocA._id,
    category: 'Training',
    displayMonthYear: 'January 2027',
    title: 'District A public news',
    shortSummary: 'Public summary A.',
    publicationDate: '2027-01-05',
    publicationStatus: 'Published',
    isVisible: true
  });
  newsB = await NewsArticle.create({
    associationId: assocB._id,
    category: 'Training',
    displayMonthYear: 'January 2027',
    title: 'District B secret news',
    shortSummary: 'Public summary B.',
    publicationDate: '2027-01-05',
    publicationStatus: 'Published',
    isVisible: true
  });

  await cookieFor('platform', platformAdmin.email);
  await cookieFor('adminA', adminA.email);
  await cookieFor('limitedA', limitedA.email);
  await cookieFor('auditorA', auditorA.email);
  await cookieFor('achLimitedA', achLimitedA.email);
}, 180000);

afterAll(async () => {
  for (const filePath of uploadedPaths) {
    await fs.rm(filePath, { force: true }).catch(() => {});
  }
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('authentication routes', () => {
  it('correct login returns a valid session cookie', async () => {
    const res = await login(platformAdmin.email);
    expect(res.status).toBe(200);
    const setCookie = (res.headers['set-cookie'] || []).join(';');
    expect(setCookie).toContain(`${env.cookieName}=`);
    const cookie = (res.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
    const me = await request(app).get('/api/auth/me').set('Cookie', cookie);
    expect(me.status).toBe(200);
    expect(JSON.stringify(me.body)).toContain(platformAdmin.email);
  });

  it('incorrect login returns HTTP 401', async () => {
    const wrongPassword = await login(platformAdmin.email, 'wrong-password');
    expect(wrongPassword.status).toBe(401);
    const unknownUser = await login('nobody@test.local', 'whatever123');
    expect(unknownUser.status).toBe(401);
  });

  it('too many login attempts return HTTP 429', async () => {
    const ip = '203.0.113.99';
    const statuses = [];
    for (let i = 0; i < 30; i += 1) {
      const res = await login(adminA.email, 'wrong-password', ip);
      statuses.push(res.status);
      if (res.status === 429) break;
    }
    expect(statuses).toContain(401);
    expect(statuses[statuses.length - 1]).toBe(429);
  });
});

describe('CMS permission and district scoping', () => {
  it('CMS requests without the required permission return HTTP 403', async () => {
    const news = await request(app)
      .get('/api/admin/collections/news')
      .set('Cookie', cookies.limitedA);
    // limitedA holds news.view: listing news is allowed, athletes is not.
    expect(news.status).toBe(200);
    const athletes = await request(app)
      .get('/api/admin/collections/athletes')
      .set('Cookie', cookies.limitedA);
    expect(athletes.status).toBe(403);
    const unauthenticated = await request(app).get('/api/admin/collections/news');
    expect(unauthenticated.status).toBe(401);
  });

  it('a district A user receives HTTP 404 for district B records', async () => {
    const put = await request(app)
      .put(`/api/admin/collections/news/${newsB._id}`)
      .set('Cookie', cookies.adminA)
      .send(validNewsPayload());
    expect(put.status).toBe(404);

    const del = await request(app)
      .delete(`/api/admin/collections/news/${newsB._id}`)
      .set('Cookie', cookies.adminA);
    expect(del.status).toBe(404);
    expect(await NewsArticle.findById(newsB._id).lean()).toBeTruthy();

    const list = await request(app)
      .get('/api/admin/collections/news?limit=100')
      .set('Cookie', cookies.adminA);
    expect(list.status).toBe(200);
    expect(JSON.stringify(list.body)).not.toContain('District B secret news');
  });
});

describe('Fix 1 platform security rules (route level)', () => {
  it('lists only own-district users and roles for a non-platform user', async () => {
    const users = await request(app).get('/api/platform/users').set('Cookie', cookies.adminA);
    expect(users.status).toBe(200);
    const emails = users.body.items.map((u) => u.email);
    expect(emails).toContain(adminA.email);
    expect(emails).not.toContain(userB.email);
    expect(emails).not.toContain(platformAdmin.email);

    const roles = await request(app).get('/api/platform/roles').set('Cookie', cookies.adminA);
    expect(roles.status).toBe(200);
    const names = roles.body.items.map((r) => r.name);
    expect(names).toContain('District A Admin');
    expect(names).not.toContain('District B Admin');
    expect(names).not.toContain('Platform Admin');
  });

  it('returns 404 when editing or deleting another district user or role by ID', async () => {
    const putUser = await request(app)
      .put(`/api/platform/users/${userB._id}`)
      .set('Cookie', cookies.adminA)
      .send({ name: 'Hijacked Name' });
    expect(putUser.status).toBe(404);

    const delUser = await request(app)
      .delete(`/api/platform/users/${userB._id}`)
      .set('Cookie', cookies.adminA);
    expect(delUser.status).toBe(404);
    expect(await User.findById(userB._id).lean()).toBeTruthy();

    const putRole = await request(app)
      .put(`/api/platform/roles/${bAdminRole._id}`)
      .set('Cookie', cookies.adminA)
      .send({ name: 'Hijacked Role', permissions: ['news.view'] });
    expect(putRole.status).toBe(404);

    const delRole = await request(app)
      .delete(`/api/platform/roles/${bAdminRole._id}`)
      .set('Cookie', cookies.adminA);
    expect(delRole.status).toBe(404);
    expect(await Role.findById(bAdminRole._id).lean()).toBeTruthy();
  });

  it('forces isPlatformScope to false for non-platform role creation', async () => {
    const res = await request(app)
      .post('/api/platform/roles')
      .set('Cookie', cookies.adminA)
      .send({
        name: 'Scoped Role Attempt',
        description: 'attempt platform scope',
        permissions: ['news.view'],
        isPlatformScope: true
      });
    expect(res.status).toBe(201);
    expect(res.body.item.isPlatformScope).toBe(false);
    expect(String(res.body.item.associationId)).toBe(String(assocA._id));
  });

  it('rejects unknown permissions and permissions the caller does not hold', async () => {
    const unknown = await request(app)
      .post('/api/platform/roles')
      .set('Cookie', cookies.adminA)
      .send({ name: 'Unknown Perm Role', permissions: ['bogus.permission'] });
    expect(unknown.status).toBe(400);

    const unheld = await request(app)
      .post('/api/platform/roles')
      .set('Cookie', cookies.adminA)
      .send({ name: 'Audit Perm Role', permissions: ['audit.view'] });
    expect(unheld.status).toBe(403);
  });

  it('rejects assigning other-district, platform, or over-privileged roles to users', async () => {
    const otherDistrict = await request(app)
      .post('/api/platform/users')
      .set('Cookie', cookies.adminA)
      .send({
        name: 'Cross Role User',
        email: 'cross-role@test.local',
        password: 'CrossRole2026!',
        roleId: String(bAdminRole._id)
      });
    expect(otherDistrict.status).toBe(404);

    const platformRoleAssign = await request(app)
      .post('/api/platform/users')
      .set('Cookie', cookies.adminA)
      .send({
        name: 'Platform Role User',
        email: 'platform-role@test.local',
        password: 'PlatformRole2026!',
        roleId: String(platformRole._id)
      });
    expect(platformRoleAssign.status).toBe(404);

    const overPrivilegedRole = await Role.create({
      name: 'Over Privileged A',
      permissions: ['audit.view', 'news.view'],
      associationId: assocA._id
    });
    const overPrivileged = await request(app)
      .post('/api/platform/users')
      .set('Cookie', cookies.adminA)
      .send({
        name: 'Over Privileged User',
        email: 'over-priv@test.local',
        password: 'OverPriv2026!',
        roleId: String(overPrivilegedRole._id)
      });
    expect(overPrivileged.status).toBe(403);
  });

  it('rejects changing your own role or deactivating yourself, but allows your own name', async () => {
    const selfRole = await request(app)
      .put(`/api/platform/users/${adminA._id}`)
      .set('Cookie', cookies.adminA)
      .send({ roleId: String(limitedRole._id) });
    expect(selfRole.status).toBe(400);

    const selfDeactivate = await request(app)
      .put(`/api/platform/users/${adminA._id}`)
      .set('Cookie', cookies.adminA)
      .send({ isActive: false });
    expect(selfDeactivate.status).toBe(400);

    const selfName = await request(app)
      .put(`/api/platform/users/${adminA._id}`)
      .set('Cookie', cookies.adminA)
      .send({ name: 'District A Admin Renamed' });
    expect(selfName.status).toBe(200);
    await User.findByIdAndUpdate(adminA._id, { name: adminA.name });
  });

  it('protects system roles from non-platform edits and from deletion', async () => {
    const editSystem = await request(app)
      .put(`/api/platform/roles/${systemRoleA._id}`)
      .set('Cookie', cookies.adminA)
      .send({ name: 'System Role Hijack', permissions: ['news.view'] });
    expect(editSystem.status).toBe(403);

    const editPlatformSystem = await request(app)
      .put(`/api/platform/roles/${platformRole._id}`)
      .set('Cookie', cookies.adminA)
      .send({ name: 'Platform Role Hijack', permissions: ['news.view'] });
    expect(editPlatformSystem.status).toBe(404);

    const deleteSystem = await request(app)
      .delete(`/api/platform/roles/${platformRole._id}`)
      .set('Cookie', cookies.platform);
    expect(deleteSystem.status).toBe(400);
  });
});

describe('public routes never expose sensitive athlete fields', () => {
  it('every public route returns 200 without sensitive athlete data', async () => {
    const routes = [
      '/api/public/site',
      '/api/public/about',
      '/api/public/achievements',
      '/api/public/news',
      `/api/public/news/${newsA._id}`,
      '/api/public/dojos',
      '/api/public/gallery',
      '/api/public/faqs',
      '/api/public/quiz',
      '/api/public/contact'
    ];
    for (const route of routes) {
      const res = await request(app).get(route);
      expect(res.status, route).toBe(200);
      const text = JSON.stringify(res.body);
      expect(text, route).not.toContain(SECRET_DOB);
      expect(text, route).not.toContain(SECRET_MEDICAL);
      expect(text, route).not.toContain(SECRET_IDENTITY);
      expect(text, route).not.toContain(SECRET_GUARDIAN);
      expect(text, route).not.toContain('"dateOfBirth"');
      expect(text, route).not.toContain('"medicalNotes"');
      expect(text, route).not.toContain('"identityDocumentNote"');
      expect(text, route).not.toContain('"guardianContact"');
    }
  });
});

describe('unsafe uploads are rejected', () => {
  it('rejects SVG and text-as-PNG uploads but accepts a valid PNG', async () => {
    const svg = await request(app)
      .post('/api/admin/upload')
      .set('Cookie', cookies.adminA)
      .field('folder', 'general')
      .attach('file', SVG_BYTES, { filename: 'evil.svg', contentType: 'image/svg+xml' });
    expect(svg.status).toBe(400);

    const textAsPng = await request(app)
      .post('/api/admin/upload')
      .set('Cookie', cookies.adminA)
      .field('folder', 'general')
      .attach('file', TEXT_BYTES, { filename: 'notes.png', contentType: 'image/png' });
    expect(textAsPng.status).toBe(400);

    const valid = await request(app)
      .post('/api/admin/upload')
      .set('Cookie', cookies.adminA)
      .field('folder', 'general')
      .attach('file', PNG_BYTES, { filename: 'photo.png', contentType: 'image/png' });
    expect(valid.status).toBe(201);
    expect(valid.body.url).toMatch(/^\/uploads\/general\/.*\.png$/);
    uploadedPaths.push(path.resolve(env.uploadDir, valid.body.url.replace('/uploads/', '')));
  });
});

describe('unsafe URL fields are rejected', () => {
  it('rejects javascript: news URLs with HTTP 400', async () => {
    const res = await request(app)
      .post('/api/admin/collections/news')
      .set('Cookie', cookies.adminA)
      .send(validNewsPayload({ relatedMediaLink: 'javascript:alert(1)' }));
    expect(res.status).toBe(400);

    const cover = await request(app)
      .post('/api/admin/collections/news')
      .set('Cookie', cookies.adminA)
      .send(validNewsPayload({ coverPhoto: 'javascript:alert(1)' }));
    expect(cover.status).toBe(400);
  });

  it('accepts valid HTTPS links and internal image paths', async () => {
    const res = await request(app)
      .post('/api/admin/collections/news')
      .set('Cookie', cookies.adminA)
      .send(
        validNewsPayload({
          relatedMediaLink: 'https://example.com/story',
          coverPhoto: '/images/group-practice.svg'
        })
      );
    expect(res.status).toBe(201);
  });
});

describe('audit log privacy and filtering', () => {
  it('never exposes edited medical notes to an audit.view user without athletes.view', async () => {
    const list = await request(app)
      .get('/api/admin/collections/athletes?limit=5')
      .set('Cookie', cookies.adminA);
    expect(list.status).toBe(200);
    const athlete = list.body.items.find((a) => String(a._id) === String(athleteA._id));
    expect(athlete).toBeTruthy();

    const edited = await request(app)
      .put(`/api/admin/collections/athletes/${athleteA._id}`)
      .set('Cookie', cookies.adminA)
      .send({ ...athlete, medicalNotes: AUDIT_CANARY });
    expect(edited.status).toBe(200);

    const audit = await request(app)
      .get('/api/platform/audit-logs?action=athletes.edit&limit=5')
      .set('Cookie', cookies.auditorA);
    expect(audit.status).toBe(200);
    const text = JSON.stringify(audit.body);
    expect(text).not.toContain(AUDIT_CANARY);
    expect(text).not.toContain(SECRET_MEDICAL);
    const first = audit.body.items[0];
    expect(first.note).toContain('Sensitive fields changed: medicalNotes');
    expect(first.after.medicalNotes).toBe('[REDACTED]');
    expect(first.before.medicalNotes).toBe('[REDACTED]');
  });

  it('validates date filters and escapes regex filters', async () => {
    const badFrom = await request(app)
      .get('/api/platform/audit-logs?from=not-a-date')
      .set('Cookie', cookies.auditorA);
    expect(badFrom.status).toBe(400);
    expect(badFrom.body.error).toMatch(/Invalid "from" date filter/);

    const badRange = await request(app)
      .get('/api/platform/audit-logs?from=2026-02-01&to=2026-01-01')
      .set('Cookie', cookies.auditorA);
    expect(badRange.status).toBe(400);

    const goodRange = await request(app)
      .get('/api/platform/audit-logs?from=2026-01-01&to=2027-12-31')
      .set('Cookie', cookies.auditorA);
    expect(goodRange.status).toBe(200);

    const regexUser = await request(app)
      .get('/api/platform/audit-logs?user=.*')
      .set('Cookie', cookies.auditorA);
    expect(regexUser.status).toBe(200);
    expect(regexUser.body.pagination.total).toBe(0);
  });

  it('achievements list hides full athlete details from users without athletes.view', async () => {
    const limited = await request(app)
      .get('/api/admin/collections/achievements?limit=5')
      .set('Cookie', cookies.achLimitedA);
    expect(limited.status).toBe(200);
    const item = limited.body.items[0];
    expect(item.athleteSummary.computedCategory).toBeTruthy();
    expect(item.athleteSummary.fullName).toBeUndefined();
    expect(JSON.stringify(item)).not.toContain('"dateOfBirth"');
  });
});
