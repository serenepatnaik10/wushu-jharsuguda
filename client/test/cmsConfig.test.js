import { describe, expect, it } from 'vitest';
import { ADMIN_GROUPS, COLLECTION_SCHEMAS, SINGLETON_SCHEMAS } from '../src/modules/admin/cmsConfig.js';

// Fields the server computes and the public API returns, so they are valid
// list badges even though they never appear as editable form fields.
const COMPUTED_FIELDS = new Set(['computedCategory']);

describe('CMS config consistency (client menu vs schemas)', () => {
  it('every menu item has a matching schema and vice versa', () => {
    const menuItems = ADMIN_GROUPS.flatMap((g) => g.items);
    for (const item of menuItems) {
      const schema = item.kind === 'singleton' ? SINGLETON_SCHEMAS[item.key] : COLLECTION_SCHEMAS[item.key];
      expect(schema, `menu item without schema: ${item.key}`).toBeDefined();
    }
    for (const key of Object.keys(SINGLETON_SCHEMAS)) {
      expect(
        menuItems.find((i) => i.key === key && i.kind === 'singleton'),
        `singleton not in menu: ${key}`,
      ).toBeDefined();
    }
    for (const key of Object.keys(COLLECTION_SCHEMAS)) {
      expect(
        menuItems.find((i) => i.key === key && i.kind === 'collection'),
        `collection not in menu: ${key}`,
      ).toBeDefined();
    }
  });

  it('menu keys are unique', () => {
    const keys = ADMIN_GROUPS.flatMap((g) => g.items.map((i) => i.key));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('every field has a name, label and type; names are unique per resource', () => {
    for (const [resource, schema] of Object.entries({ ...SINGLETON_SCHEMAS, ...COLLECTION_SCHEMAS })) {
      const names = schema.fields.map((f) => f.name);
      expect(new Set(names).size, `${resource} has duplicate field names`).toBe(names.length);
      for (const field of schema.fields) {
        expect(field.name, `${resource}: field without name`).toBeTruthy();
        expect(field.label, `${resource}.${field.name}: field without label`).toBeTruthy();
        expect(field.type, `${resource}.${field.name}: field without type`).toBeTruthy();
      }
    }
  });

  it('select fields define options and lookup fields define a resource', () => {
    for (const [resource, schema] of Object.entries({ ...SINGLETON_SCHEMAS, ...COLLECTION_SCHEMAS })) {
      for (const field of schema.fields) {
        if (field.type === 'select') {
          expect(field.options?.length, `${resource}.${field.name}: select without options`).toBeGreaterThan(0);
        }
        if (field.type === 'lookup') {
          expect(field.lookupResource, `${resource}.${field.name}: lookup without resource`).toBeTruthy();
        }
      }
    }
  });

  it('list summary/badge fields point at real fields (or server-computed values)', () => {
    for (const [resource, schema] of Object.entries(COLLECTION_SCHEMAS)) {
      const names = schema.fields.map((f) => f.name);
      if (schema.summaryField && !schema.summaryField.includes('.')) {
        expect(names, `${resource}: summaryField ${schema.summaryField} is not a field`).toContain(schema.summaryField);
      }
      if (schema.badgeField && !COMPUTED_FIELDS.has(schema.badgeField)) {
        expect(names, `${resource}: badgeField ${schema.badgeField} is not a field`).toContain(schema.badgeField);
      }
    }
  });

  it('covers the PRD Section 6 sections', () => {
    const expectedSingletons = ['hero', 'homerules', 'about', 'traininghub', 'medalstats', 'partners', 'contact', 'map', 'enquiryform', 'seo', 'faqconfig'];
    const expectedCollections = [
      'ticker',
      'members',
      'coaches',
      'athletes',
      'dojos',
      'sessions',
      'achievements',
      'medals',
      'championships',
      'awards',
      'certificates',
      'affiliations',
      'sportsbodies',
      'sponsors',
      'news',
      'photos',
      'videos',
      'albums',
      'messages',
      'faqs',
      'quiz',
    ];
    for (const key of expectedSingletons) expect(SINGLETON_SCHEMAS[key], `missing singleton: ${key}`).toBeDefined();
    for (const key of expectedCollections) expect(COLLECTION_SCHEMAS[key], `missing collection: ${key}`).toBeDefined();
  });
});
