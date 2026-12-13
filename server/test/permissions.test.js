import { describe, expect, it } from 'vitest';
import {
  ALL_PERMISSIONS,
  ASSOCIATION_ADMIN_PERMISSIONS,
  DEFAULT_ROLES,
  SECTION_SPECS
} from '../src/config/permissions.js';

describe('permission catalog (PRD Section 7)', () => {
  it('defines every section with unique keys', () => {
    const keys = SECTION_SPECS.map((s) => s.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain('hero');
    expect(keys).toContain('messages');
    expect(keys).toContain('quiz');
  });

  it('every section type matches its allowed actions', () => {
    for (const section of SECTION_SPECS) {
      if (section.type === 'one') {
        expect(section.actions).toEqual(['view', 'edit']);
      } else if (section.type === 'visitor') {
        expect(section.actions).toEqual(['view', 'delete']);
      } else if (section.type === 'many') {
        expect(section.actions).toContain('create');
        expect(section.actions).toContain('delete');
      }
    }
  });

  it('ALL_PERMISSIONS are unique page.action strings', () => {
    expect(new Set(ALL_PERMISSIONS).size).toBe(ALL_PERMISSIONS.length);
    for (const p of ALL_PERMISSIONS) {
      expect(p).toMatch(/^[a-z]+\.[a-z]+$/);
    }
  });

  it('Association Admin default excludes platform governance', () => {
    expect(ASSOCIATION_ADMIN_PERMISSIONS).toContain('dojos.delete');
    expect(ASSOCIATION_ADMIN_PERMISSIONS).toContain('messages.view');
    expect(ASSOCIATION_ADMIN_PERMISSIONS).not.toContain('users.create');
    expect(ASSOCIATION_ADMIN_PERMISSIONS).not.toContain('settings.edit');
    expect(ASSOCIATION_ADMIN_PERMISSIONS).not.toContain('audit.view');
  });
});

describe('default seeded roles', () => {
  it('seeds the five PRD roles by name', () => {
    const names = DEFAULT_ROLES.map((r) => r.name);
    expect(names).toEqual([
      'Platform Admin',
      'Association Admin (Secretary)',
      'Coach',
      'Media Volunteer',
      'Office Helper'
    ]);
  });

  it('Platform Admin is platform-scoped with all permissions', () => {
    const platform = DEFAULT_ROLES.find((r) => r.name === 'Platform Admin');
    expect(platform.isPlatformScope).toBe(true);
    expect(platform.permissions).toEqual(ALL_PERMISSIONS);
  });

  it('Coach cannot delete dojos or edit members; Media Volunteer has no athlete DOB access', () => {
    const coach = DEFAULT_ROLES.find((r) => r.name === 'Coach');
    expect(coach.permissions).not.toContain('dojos.delete');
    expect(coach.permissions).not.toContain('members.edit');
    expect(coach.permissions).toContain('sessions.create');

    const media = DEFAULT_ROLES.find((r) => r.name === 'Media Volunteer');
    expect(media.permissions).not.toContain('athletes.view');
    expect(media.permissions).toContain('photos.create');
    expect(media.permissions).toContain('media.upload');
  });

  it('every role permission exists in the catalog', () => {
    for (const role of DEFAULT_ROLES) {
      for (const perm of role.permissions) {
        expect(ALL_PERMISSIONS, `${role.name} has unknown permission ${perm}`).toContain(perm);
      }
    }
  });
});
