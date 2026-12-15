import { render } from '@testing-library/react';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AboutStory } from '../src/modules/public/about/AboutStory.jsx';
import { HeroSection } from '../src/modules/public/home/HeroSection.jsx';
import photoCredits from '../src/modules/public/photoCreditsData.json';

// Public photographic slots must reference real JPEG files shipped in
// public/images/photos (never deleted SVG placeholders), and every
// referenced /images/... path must exist on disk.
describe('public photo assets exist and are real JPEGs', () => {
  const dir = join(process.cwd(), 'public/images');
  const photoDir = join(dir, 'photos');
  const photos = readdirSync(photoDir).filter((f) => f.endsWith('.jpg'));

  it('ships the core Wushu photograph set', () => {
    expect(photos).toContain('hero-taolu.jpg');
    expect(photos).toContain('training-floor.jpg');
    expect(photos).toContain('sanda-bout.jpg');
    expect(photos).toContain('sword-form.jpg');
    expect(photos).toContain('medal-ceremony.jpg');
    expect(photos).toContain('dojo-interior.jpg');
  });

  it('every shipped photo starts with JPEG magic bytes', () => {
    for (const file of photos) {
      const bytes = readFileSync(join(photoDir, file));
      expect(bytes[0], file).toBe(0xff);
      expect(bytes[1], file).toBe(0xd8);
      expect(bytes[2], file).toBe(0xff);
      expect(bytes.length, file).toBeGreaterThan(10000);
    }
  });

  it('only the JDWA logo and neutral person placeholders remain as SVGs; no scene placeholders ship', () => {
    const svgs = readdirSync(dir)
      .filter((f) => f.endsWith('.svg'))
      .sort();
    expect(svgs).toEqual(['logo-jdwa.svg', 'placeholder-avatar.svg', 'placeholder-person.svg']);
  });

  it('every /images/ path referenced from src or seed data exists on disk', () => {
    const roots = [join(process.cwd(), 'src'), join(process.cwd(), '../server/src/seed')];
    const referenced = new Set();
    const walk = (d) => {
      for (const entry of readdirSync(d, { withFileTypes: true })) {
        const full = join(d, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(jsx|js)$/.test(entry.name)) {
          const text = readFileSync(full, 'utf8');
          for (const m of text.matchAll(/\/images\/[A-Za-z0-9._/-]+/g)) {
            if (m[0] !== '/images/...') referenced.add(m[0]);
          }
        }
      }
    };
    roots.forEach(walk);
    for (const ref of referenced) {
      expect(() => readFileSync(join(process.cwd(), 'public', ref)), ref).not.toThrow();
    }
  });

  it('assigns each seeded record a unique photograph (no repeats across sections)', () => {
    const seedDir = join(process.cwd(), '../server/src/seed/data');
    const refs = [];
    for (const entry of readdirSync(seedDir)) {
      if (!entry.endsWith('.js')) continue;
      const text = readFileSync(join(seedDir, entry), 'utf8');
      refs.push(...[...text.matchAll(/\/images\/photos\/[A-Za-z0-9._-]+/g)].map((m) => m[0]));
    }
    expect(refs.length).toBe(50);
    expect(new Set(refs).size).toBe(refs.length);
  });

  it('ships no orphan photographs, no object-cover, and no blank-space backing on client images', () => {
    const srcDir = join(process.cwd(), 'src');
    const referenced = new Set();
    const walk = (d) => {
      for (const entry of readdirSync(d, { withFileTypes: true })) {
        const full = join(d, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(jsx|js)$/.test(entry.name)) {
          const text = readFileSync(full, 'utf8');
          expect(text, full).not.toContain('object-cover');
          expect(text, full).not.toContain('object-contain bg-[');
          for (const m of text.matchAll(/\/images\/photos\/([A-Za-z0-9._-]+)/g)) referenced.add(m[1]);
        }
      }
    };
    walk(srcDir);
    const seedDir = join(process.cwd(), '../server/src/seed/data');
    for (const entry of readdirSync(seedDir)) {
      if (!entry.endsWith('.js')) continue;
      const text = readFileSync(join(seedDir, entry), 'utf8');
      for (const m of text.matchAll(/\/images\/photos\/([A-Za-z0-9._-]+)/g)) referenced.add(m[1]);
    }
    for (const file of photos) {
      expect(referenced.has(file), file).toBe(true);
    }
    const credited = new Set(photoCredits.map((c) => c.file));
    for (const file of referenced) {
      expect(credited.has(file), `missing photo credit for ${file}`).toBe(true);
    }
    for (const file of credited) {
      expect(photos, `credit for missing photo ${file}`).toContain(file);
    }
  });
});

describe('graceful fallback for missing/empty image sources', () => {
  it('About showcase falls back to a photograph when the CMS url is empty', () => {
    const about = { showcasePhotographs: [{ url: '', title: 'Empty', description: '', alt: 'Empty alt' }] };
    const { container } = render(<AboutStory about={about} openLightbox={vi.fn()} />);
    expect(container.querySelector('img')?.getAttribute('src')).toContain('/images/photos/manilajf9831-06.jpg');
  });

  it('Hero strip falls back to a photograph when the CMS url is empty', () => {
    const hero = { stripPhotographs: [{ url: '', title: 'Empty', description: '', alt: 'Empty alt' }] };
    const { container } = render(
      <MemoryRouter>
        <HeroSection hero={hero} openLightbox={vi.fn()} />
      </MemoryRouter>,
    );
    const srcs = [...container.querySelectorAll('img')].map((img) => img.getAttribute('src'));
    expect(srcs).toContain('/images/photos/manilajf9831-05.jpg');
  });
});
