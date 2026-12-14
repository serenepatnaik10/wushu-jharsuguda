import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import platformRoutes from '../src/modules/platform/platform.routes.js';
import { errorMiddleware } from '../src/shared/errors.js';

// In-memory fakes for the Mongoose models used by platform.routes.js.
// They implement only the query surface those routes use (find/findOne/
// findById/create/findOneAndUpdate/countDocuments/deleteOne/deleteMany
// with chainable select/populate/sort/lean), so the route tests below run
// with no database connection and no credentials.
const h = vi.hoisted(() => {
  const DISTRICT_MANAGER_PERMISSIONS = ['users.view', 'users.create', 'users.edit', 'users.delete', 'roles.view', 'roles.create', 'roles.edit', 'roles.delete', 'news.view', 'news.create'];

  const ROLE_FIXTURES = [
    {
      _id: 'role-platform',
      name: 'Platform Admin',
      description: '',
      associationId: null,
      isPlatformScope: true,
      isSystem: true,
      permissions: [
        'users.view',
        'users.create',
        'users.edit',
        'users.delete',
        'roles.view',
        'roles.create',
        'roles.edit',
        'roles.delete',
        'settings.view',
        'settings.edit',
        'audit.view',
        'news.view',
      ],
    },
    {
      _id: 'role-district-manager-a',
      name: 'District Manager A',
      description: '',
      associationId: 'assoc-a',
      isPlatformScope: false,
      isSystem: false,
      permissions: [...DISTRICT_MANAGER_PERMISSIONS],
    },
    {
      _id: 'role-news-a',
      name: 'News Helper A',
      description: '',
      associationId: 'assoc-a',
      isPlatformScope: false,
      isSystem: false,
      permissions: ['news.view'],
    },
    {
      _id: 'role-elevated-a',
      name: 'Elevated A',
      description: '',
      associationId: 'assoc-a',
      isPlatformScope: false,
      isSystem: false,
      permissions: ['news.view', 'athletes.delete'],
    },
    {
      _id: 'role-system-a',
      name: 'District System A',
      description: '',
      associationId: 'assoc-a',
      isPlatformScope: false,
      isSystem: true,
      permissions: ['news.view'],
    },
    {
      _id: 'role-district-b',
      name: 'District Manager B',
      description: '',
      associationId: 'assoc-b',
      isPlatformScope: false,
      isSystem: false,
      permissions: ['news.view'],
    },
  ];

  const USER_FIXTURES = [
    { _id: 'user-platform', name: 'Platform User', email: 'platform@test.local', passwordHash: 'x', roleId: 'role-platform', associationId: null, isActive: true },
    { _id: 'user-mgr-a', name: 'District Manager', email: 'manager-a@test.local', passwordHash: 'x', roleId: 'role-district-manager-a', associationId: 'assoc-a', isActive: true },
    { _id: 'user-member-a', name: 'Member A', email: 'member-a@test.local', passwordHash: 'x', roleId: 'role-news-a', associationId: 'assoc-a', isActive: true },
    { _id: 'user-member-b', name: 'Member B', email: 'member-b@test.local', passwordHash: 'x', roleId: 'role-district-b', associationId: 'assoc-b', isActive: true },
  ];

  const SESSION_FIXTURES = [{ _id: 'session-1', userId: 'user-member-a', tokenHash: 'hash-1' }];

  // Mirrors the req.user shape built by the real requireAuth middleware.
  const TEST_USERS = {
    platform: {
      id: 'user-platform',
      _id: 'user-platform',
      roleId: 'role-platform',
      roleName: 'Platform Admin',
      isPlatformScope: true,
      associationId: null,
      permissions: [
        'users.view',
        'users.create',
        'users.edit',
        'users.delete',
        'roles.view',
        'roles.create',
        'roles.edit',
        'roles.delete',
        'settings.view',
        'settings.edit',
        'audit.view',
        'news.view',
      ],
    },
    districtManager: {
      id: 'user-mgr-a',
      _id: 'user-mgr-a',
      roleId: 'role-district-manager-a',
      roleName: 'District Manager A',
      isPlatformScope: false,
      associationId: 'assoc-a',
      permissions: [...DISTRICT_MANAGER_PERMISSIONS],
    },
  };

  function matches(doc, filter) {
    for (const [key, value] of Object.entries(filter || {})) {
      if (key === '$or') {
        if (!value.some((sub) => matches(doc, sub))) return false;
      } else if (value === null) {
        if (doc[key] != null) return false;
      } else if (String(doc[key]) !== String(value)) {
        return false;
      }
    }
    return true;
  }

  function makeQuery(getValue) {
    const query = {
      select() {
        return query;
      },
      populate() {
        return query;
      },
      sort() {
        return query;
      },
      skip() {
        return query;
      },
      limit() {
        return query;
      },
      lean() {
        return Promise.resolve(getValue());
      },
      then(resolve, reject) {
        return Promise.resolve(getValue()).then(resolve, reject);
      },
      catch(reject) {
        return Promise.resolve(getValue()).catch(reject);
      },
    };
    return query;
  }

  function makeModel(fixtures) {
    const store = new Map();
    let counter = 0;
    const model = {
      __store: store,
      __seed(docs) {
        store.clear();
        for (const doc of docs) store.set(String(doc._id), structuredClone(doc));
      },
      find(filter = {}) {
        return makeQuery(() => [...store.values()].filter((doc) => matches(doc, filter)).map((doc) => structuredClone(doc)));
      },
      findOne(filter = {}) {
        return makeQuery(() => {
          const found = [...store.values()].find((doc) => matches(doc, filter));
          return found ? structuredClone(found) : null;
        });
      },
      findById(id) {
        return model.findOne({ _id: id });
      },
      async create(doc) {
        const _id = doc._id ?? `generated-${++counter}`;
        const stored = { ...structuredClone(doc), _id };
        store.set(String(_id), stored);
        return { ...structuredClone(stored), toObject: () => structuredClone(stored) };
      },
      findOneAndUpdate(filter, update) {
        return makeQuery(() => {
          const found = [...store.values()].find((doc) => matches(doc, filter));
          if (!found) return null;
          Object.assign(found, structuredClone(update?.$set || {}));
          return structuredClone(found);
        });
      },
      findByIdAndUpdate(id, update) {
        return model.findOneAndUpdate({ _id: id }, update);
      },
      async countDocuments(filter = {}) {
        return [...store.values()].filter((doc) => matches(doc, filter)).length;
      },
      async deleteOne(filter) {
        const found = [...store.values()].find((doc) => matches(doc, filter));
        if (found) store.delete(String(found._id));
        return { deletedCount: found ? 1 : 0 };
      },
      async deleteMany(filter) {
        let deleted = 0;
        for (const doc of [...store.values()]) {
          if (matches(doc, filter)) {
            store.delete(String(doc._id));
            deleted += 1;
          }
        }
        return { deletedCount: deleted };
      },
    };
    model.__seed(fixtures);
    return model;
  }

  const Role = makeModel(ROLE_FIXTURES);
  const User = makeModel(USER_FIXTURES);
  const Session = makeModel(SESSION_FIXTURES);

  return {
    Role,
    User,
    Session,
    TEST_USERS,
    reset() {
      Role.__seed(ROLE_FIXTURES);
      User.__seed(USER_FIXTURES);
      Session.__seed(SESSION_FIXTURES);
    },
  };
});

vi.mock('../src/models/Role.js', () => ({ default: h.Role }));
vi.mock('../src/models/User.js', () => ({ default: h.User }));
vi.mock('../src/models/Session.js', () => ({ default: h.Session }));
vi.mock('../src/services/audit.service.js', () => ({ recordAudit: vi.fn(async () => undefined) }));
vi.mock('../src/shared/auth.middleware.js', async () => {
  const { AppError } = await import('../src/shared/errors.js');
  return {
    requireAuth: (req, _res, next) => {
      const user = h.TEST_USERS[req.headers['x-test-user']];
      if (!user) return next(new AppError(401, 'Authentication required. Please sign in.'));
      req.user = user;
      return next();
    },
  };
});

const app = express();
app.use(express.json());
app.use('/api/platform', platformRoutes);
app.use(errorMiddleware);

beforeEach(() => h.reset());

describe('district-scoped user and role queries', () => {
  it('lists only own-district roles for a non-platform user', async () => {
    const res = await request(app).get('/api/platform/roles').set('x-test-user', 'districtManager').expect(200);
    const ids = res.body.items.map((r) => r._id);
    expect(ids).toContain('role-district-manager-a');
    expect(ids).toContain('role-news-a');
    expect(ids).not.toContain('role-district-b');
    expect(ids).not.toContain('role-platform');
  });

  it('lists only own-district users for a non-platform user', async () => {
    const res = await request(app).get('/api/platform/users').set('x-test-user', 'districtManager').expect(200);
    const ids = res.body.items.map((u) => u._id);
    expect(ids).toContain('user-member-a');
    expect(ids).not.toContain('user-member-b');
    expect(ids).not.toContain('user-platform');
  });

  it('returns 404 when editing another district role by ID', async () => {
    await request(app)
      .put('/api/platform/roles/role-district-b')
      .set('x-test-user', 'districtManager')
      .send({ name: 'Hijacked Role', description: '', permissions: ['news.view'] })
      .expect(404);
    expect(h.Role.__store.get('role-district-b').name).toBe('District Manager B');
  });

  it('returns 404 when deleting another district role by ID', async () => {
    await request(app).delete('/api/platform/roles/role-district-b').set('x-test-user', 'districtManager').expect(404);
    expect(h.Role.__store.has('role-district-b')).toBe(true);
  });

  it('returns 404 when editing another district user by ID', async () => {
    await request(app).put('/api/platform/users/user-member-b').set('x-test-user', 'districtManager').send({ name: 'Hijacked' }).expect(404);
    expect(h.User.__store.get('user-member-b').name).toBe('Member B');
  });

  it('returns 404 when deleting another district user by ID', async () => {
    await request(app).delete('/api/platform/users/user-member-b').set('x-test-user', 'districtManager').expect(404);
    expect(h.User.__store.has('user-member-b')).toBe(true);
  });
});

describe('platform-scope role restrictions', () => {
  it('ignores isPlatformScope from a non-platform user and always saves false', async () => {
    const res = await request(app)
      .post('/api/platform/roles')
      .set('x-test-user', 'districtManager')
      .send({ name: 'Sneaky Platform Role', description: '', permissions: ['news.view'], isPlatformScope: true })
      .expect(201);
    expect(res.body.item.isPlatformScope).toBe(false);
    expect(res.body.item.associationId).toBe('assoc-a');
  });

  it('still allows a platform user to create a platform-scope role', async () => {
    const res = await request(app)
      .post('/api/platform/roles')
      .set('x-test-user', 'platform')
      .send({ name: 'Second Platform Role', description: '', permissions: ['news.view'], isPlatformScope: true, associationId: 'assoc-a' })
      .expect(201);
    expect(res.body.item.isPlatformScope).toBe(true);
    expect(res.body.item.associationId).toBeNull();
  });

  it('rejects assigning a platform-scope role to a new user by a non-platform user', async () => {
    await request(app)
      .post('/api/platform/users')
      .set('x-test-user', 'districtManager')
      .send({ name: 'New Person', email: 'new-person@test.local', password: 'password123', roleId: 'role-platform' })
      .expect(404);
  });

  it('still allows a platform user to create a user with a platform-scope role', async () => {
    const res = await request(app)
      .post('/api/platform/users')
      .set('x-test-user', 'platform')
      .send({ name: 'Second Platform User', email: 'platform2@test.local', password: 'password123', roleId: 'role-platform', associationId: 'assoc-a' })
      .expect(201);
    expect(res.body.item.associationId).toBeNull();
  });
});

describe('valid permission names and permission ownership', () => {
  it('rejects unknown permission names on role create', async () => {
    await request(app)
      .post('/api/platform/roles')
      .set('x-test-user', 'districtManager')
      .send({ name: 'Bad Perm Role', description: '', permissions: ['totally.bogus'] })
      .expect(400);
  });

  it('rejects unknown permission names for platform users too', async () => {
    await request(app)
      .post('/api/platform/roles')
      .set('x-test-user', 'platform')
      .send({ name: 'Bad Perm Role', description: '', permissions: ['bogus.perm'], associationId: 'assoc-a' })
      .expect(400);
  });

  it('rejects assigning a valid permission the caller does not hold', async () => {
    await request(app)
      .post('/api/platform/roles')
      .set('x-test-user', 'districtManager')
      .send({ name: 'Escalated Role', description: '', permissions: ['athletes.delete'] })
      .expect(403);
  });

  it('allows creating a role with permissions the caller holds', async () => {
    const res = await request(app)
      .post('/api/platform/roles')
      .set('x-test-user', 'districtManager')
      .send({ name: 'News Creator', description: '', permissions: ['news.create'] })
      .expect(201);
    expect(res.body.item.permissions).toEqual(['news.create']);
  });

  it('rejects editing a role to add a permission the caller does not hold', async () => {
    await request(app)
      .put('/api/platform/roles/role-news-a')
      .set('x-test-user', 'districtManager')
      .send({ name: 'News Helper A', description: '', permissions: ['news.view', 'athletes.delete'] })
      .expect(403);
    expect(h.Role.__store.get('role-news-a').permissions).toEqual(['news.view']);
  });
});

describe('role assignment restrictions', () => {
  const newUser = { name: 'New Person', email: 'new-person@test.local', password: 'password123' };

  it('rejects creating a user with a role that grants permissions the caller lacks', async () => {
    await request(app)
      .post('/api/platform/users')
      .set('x-test-user', 'districtManager')
      .send({ ...newUser, roleId: 'role-elevated-a' })
      .expect(403);
  });

  it('rejects creating a user with another district role', async () => {
    await request(app)
      .post('/api/platform/users')
      .set('x-test-user', 'districtManager')
      .send({ ...newUser, roleId: 'role-district-b' })
      .expect(404);
  });

  it('allows creating a user with an own-district role the caller may assign', async () => {
    const res = await request(app)
      .post('/api/platform/users')
      .set('x-test-user', 'districtManager')
      .send({ ...newUser, roleId: 'role-news-a' })
      .expect(201);
    expect(res.body.item.roleId).toBe('role-news-a');
    expect(res.body.item.associationId).toBe('assoc-a');
  });

  it('rejects editing a user onto a role that grants permissions the caller lacks', async () => {
    await request(app).put('/api/platform/users/user-member-a').set('x-test-user', 'districtManager').send({ roleId: 'role-elevated-a' }).expect(403);
    expect(h.User.__store.get('user-member-a').roleId).toBe('role-news-a');
  });

  it('rejects editing a user onto another district role', async () => {
    await request(app).put('/api/platform/users/user-member-a').set('x-test-user', 'districtManager').send({ roleId: 'role-district-b' }).expect(404);
  });
});

describe('self-role and self-deactivation protection', () => {
  it('rejects changing your own roleId', async () => {
    await request(app).put('/api/platform/users/user-mgr-a').set('x-test-user', 'districtManager').send({ roleId: 'role-news-a' }).expect(400);
    expect(h.User.__store.get('user-mgr-a').roleId).toBe('role-district-manager-a');
  });

  it('rejects deactivating your own account', async () => {
    await request(app).put('/api/platform/users/user-mgr-a').set('x-test-user', 'districtManager').send({ isActive: false }).expect(400);
    expect(h.User.__store.get('user-mgr-a').isActive).toBe(true);
  });

  it('still allows editing your own name', async () => {
    const res = await request(app).put('/api/platform/users/user-mgr-a').set('x-test-user', 'districtManager').send({ name: 'Renamed Manager' }).expect(200);
    expect(res.body.item.name).toBe('Renamed Manager');
  });
});

describe('system-role editing restrictions', () => {
  it('rejects editing a system role by a non-platform user', async () => {
    await request(app)
      .put('/api/platform/roles/role-system-a')
      .set('x-test-user', 'districtManager')
      .send({ name: 'Renamed System', description: '', permissions: ['news.view'] })
      .expect(403);
    expect(h.Role.__store.get('role-system-a').name).toBe('District System A');
  });

  it('returns 404 for the platform system role to a non-platform user', async () => {
    await request(app)
      .put('/api/platform/roles/role-platform')
      .set('x-test-user', 'districtManager')
      .send({ name: 'Renamed Platform', description: '', permissions: ['news.view'] })
      .expect(404);
  });

  it('still allows a platform user to edit system roles', async () => {
    const res = await request(app)
      .put('/api/platform/roles/role-system-a')
      .set('x-test-user', 'platform')
      .send({ name: 'Renamed System', description: '', permissions: ['news.view'] })
      .expect(200);
    expect(res.body.item.name).toBe('Renamed System');

    const platformRoleRes = await request(app)
      .put('/api/platform/roles/role-platform')
      .set('x-test-user', 'platform')
      .send({ name: 'Platform Admin Renamed', description: '', permissions: ['news.view'] })
      .expect(200);
    expect(platformRoleRes.body.item.name).toBe('Platform Admin Renamed');
  });

  it('preserves the existing rule that system roles cannot be deleted', async () => {
    await request(app).delete('/api/platform/roles/role-system-a').set('x-test-user', 'platform').expect(400);
    expect(h.Role.__store.has('role-system-a')).toBe(true);
  });
});
