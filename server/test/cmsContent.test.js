import { describe, expect, it } from 'vitest';
import { ALL_PERMISSIONS, ASSOCIATION_ADMIN_PERMISSIONS } from '../src/config/permissions.js';
import { cmsSchemas } from '../src/shared/validators.js';

describe('Fix 14 CMS content (seo / faqconfig / homerules headings)', () => {
  it('registers seo and faqconfig permissions for association admins', () => {
    expect(ALL_PERMISSIONS).toContain('seo.view');
    expect(ALL_PERMISSIONS).toContain('seo.edit');
    expect(ALL_PERMISSIONS).toContain('faqconfig.view');
    expect(ALL_PERMISSIONS).toContain('faqconfig.edit');
    expect(ASSOCIATION_ADMIN_PERMISSIONS).toContain('seo.edit');
    expect(ASSOCIATION_ADMIN_PERMISSIONS).toContain('faqconfig.edit');
  });

  it('seo schema accepts cleared (empty) titles and descriptions', () => {
    const parsed = cmsSchemas.seo.parse({ homeTitle: 'Custom Home', homeDescription: '' });
    expect(parsed.homeTitle).toBe('Custom Home');
    expect(parsed.homeDescription).toBe('');
    expect(parsed.newsTitle).toBe('');
  });

  it('faqconfig schema accepts a categories list', () => {
    const parsed = cmsSchemas.faqconfig.parse({ categories: ['Custom Category'] });
    expect(parsed.categories).toEqual(['Custom Category']);
  });

  it('homerules schema preserves cleared headings instead of restoring defaults', () => {
    const parsed = cmsSchemas.homerules.parse({
      latestNewsCardsShown: 3,
      faqsShownInAccordion: 4,
      awardsNamedInSummary: 3,
      galleryAndMemberOrder: 1,
      latestNewsHeading: '',
      dojosHeading: 'My Dojos',
    });
    expect(parsed.latestNewsHeading).toBe('');
    expect(parsed.dojosHeading).toBe('My Dojos');
  });

  it('about schema stores athlete category labels', () => {
    const parsed = cmsSchemas.about.parse({
      sectionHeading: 'About',
      leadStatement: 'Lead',
      ourHistory: 'History',
      visionAndMission: 'Vision',
      objective01: 'One',
      objective02: 'Two',
      objective03: 'Three',
      athleteCategoryLabels: ['Junior', 'Senior'],
    });
    expect(parsed.athleteCategoryLabels).toEqual(['Junior', 'Senior']);
  });
});
