import { describe, expect, it } from 'vitest';
import { cmsSchemas, isSafeInternalLink, isSafeUrl } from '../src/shared/validators.js';

describe('isSafeUrl', () => {
  it.each([
    ['https://example.com/page?a=1', true],
    ['http://example.com/page', true],
    ['/uploads/general/photo.png', true],
    ['/images/group-practice.svg', true],
    ['', true],
    [null, true],
    [undefined, true],
    ['javascript:alert(1)', false],
    ['JaVaScRiPt:alert(1)', false],
    ['  javascript:alert(1)', false],
    ['java\tscript:alert(1)', false],
    ['data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==', false],
    ['vbscript:msgbox(1)', false],
    ['file:///etc/passwd', false],
    ['ftp://example.com/file', false],
    ['//evil.example.com/x.png', false],
    ['https://', false],
    ['not a url', false],
    ['images/relative.png', false],
    ['/other/path.png', false],
    ['https://example.com\\@evil.example.com', false],
    ['https://exa mple.com', false],
  ])('isSafeUrl(%j) === %s', (value, expected) => {
    expect(isSafeUrl(value)).toBe(expected);
  });
});

describe('isSafeInternalLink', () => {
  it('allows internal site routes but rejects unsafe schemes', () => {
    expect(isSafeInternalLink('/dojos')).toBe(true);
    expect(isSafeInternalLink('/uploads/general/doc.pdf')).toBe(true);
    expect(isSafeInternalLink('https://example.com')).toBe(true);
    expect(isSafeInternalLink('javascript:alert(1)')).toBe(false);
    expect(isSafeInternalLink('//evil.example.com')).toBe(false);
  });
});

const newsBase = {
  category: 'Training',
  displayMonthYear: 'January 2027',
  title: 'Safe URL test article',
  shortSummary: 'A sufficiently long summary for validation.',
  publicationDate: '2027-01-05',
};

describe('cmsSchemas safeUrl enforcement', () => {
  it('rejects a news article with javascript: in relatedMediaLink', () => {
    const res = cmsSchemas.news.safeParse({ ...newsBase, relatedMediaLink: 'javascript:alert(1)' });
    expect(res.success).toBe(false);
  });

  it('rejects a news article with javascript: in coverPhoto', () => {
    const res = cmsSchemas.news.safeParse({ ...newsBase, coverPhoto: 'javascript:alert(1)' });
    expect(res.success).toBe(false);
  });

  it('accepts valid HTTPS links and internal image paths on news', () => {
    const res = cmsSchemas.news.safeParse({
      ...newsBase,
      relatedMediaLink: 'https://example.com/story',
      coverPhoto: '/images/group-practice.svg',
      additionalPhotos: ['/uploads/general/a.png', 'https://cdn.example.com/b.jpg'],
    });
    expect(res.success).toBe(true);
  });

  it('accepts empty optional URL fields', () => {
    const res = cmsSchemas.news.safeParse({ ...newsBase, coverPhoto: '', relatedMediaLink: '' });
    expect(res.success).toBe(true);
  });

  it('enforces safe URLs on the other named fields', () => {
    expect(
      cmsSchemas.achievements.safeParse({
        athleteId: 'athlete-1',
        primaryMedalTier: 'Gold',
        activeAchievementYears: '2025',
        achievementStory: 'A story that is long enough.',
        relatedMediaLink: 'data:text/html;base64,x',
      }).success,
    ).toBe(false);

    expect(
      cmsSchemas.sportsbodies.safeParse({
        bodyName: 'Example Body',
        verificationBadge: 'Demo Record',
        governanceRole: 'Example role description',
        governanceNote: 'Example note text',
        officialWebsiteUrl: 'vbscript:msgbox(1)',
      }).success,
    ).toBe(false);

    expect(
      cmsSchemas.sponsors.safeParse({
        name: 'Example Sponsor',
        category: 'Gold',
        description: 'Example sponsor description',
        websiteLink: 'javascript:alert(1)',
      }).success,
    ).toBe(false);

    expect(
      cmsSchemas.videos.safeParse({
        title: 'Example video',
        duration: '01:00',
        shortSubtitle: 'Subtitle',
        description: 'Example video description',
        videoUrl: 'javascript:alert(1)',
      }).success,
    ).toBe(false);
  });

  it('keeps valid direct video files and internal photos working', () => {
    expect(
      cmsSchemas.videos.safeParse({
        title: 'Example video',
        duration: '01:00',
        shortSubtitle: 'Subtitle',
        description: 'Example video description',
        thumbnail: '/images/taolu-sword.svg',
        videoUrl: 'https://cdn.example.com/videos/highlight.mp4',
      }).success,
    ).toBe(true);

    expect(
      cmsSchemas.photos.safeParse({
        albumCategory: 'Training',
        title: 'Training photo',
        shortSubtitle: 'Subtitle',
        lightboxDescription: 'A description that is long enough.',
        photograph: '/uploads/general/photo.webp',
        altText: 'Training photo',
      }).success,
    ).toBe(true);
  });

  it('allows the internal hero button route but rejects script URLs there', () => {
    const heroBase = {
      topTagline: 'Tag',
      headlineLine1: 'Line',
      headlineLine2: 'Line',
      associationSubtitle: 'Sub',
      introDescription: 'Intro text',
      heroPhotoAlt: 'Alt',
      stripLocationLabel: 'Loc',
      stripDisciplinesLabel: 'Disc',
      stripMottoLabel: 'Motto',
      primaryButtonLabel: 'Enquire',
    };
    expect(cmsSchemas.hero.safeParse({ ...heroBase, primaryButtonLink: '/dojos' }).success).toBe(true);
    expect(cmsSchemas.hero.safeParse({ ...heroBase, primaryButtonLink: 'javascript:alert(1)' }).success).toBe(false);
  });
});
