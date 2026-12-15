import { render } from '@testing-library/react';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AboutStory } from '../src/modules/public/about/AboutStory.jsx';
import { HeroSection } from '../src/modules/public/home/HeroSection.jsx';

// Browsers refuse to render malformed SVG documents used via <img>, even when
// the HTTP response is 200. A raw "&" in SVG <text> is not well-formed XML.
describe('public SVG assets are well-formed XML', () => {
  const dir = join(process.cwd(), 'public/images');
  const files = readdirSync(dir).filter((f) => f.endsWith('.svg'));

  it('ships at least the known placeholder set', () => {
    expect(files).toContain('hero-kick.svg');
    expect(files).toContain('group-practice.svg');
    expect(files).toContain('podium.svg');
    expect(files).toContain('trophy-shelf.svg');
  });

  it('no SVG contains a raw unescaped ampersand', () => {
    for (const file of files) {
      const text = readFileSync(join(dir, file), 'utf8');
      expect(text, file).toMatch(/<svg[\s>]/);
      expect(text, file).not.toMatch(/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9A-Fa-f]+);)/);
    }
  });

  it('every SVG parses without a parser error', () => {
    for (const file of files) {
      const text = readFileSync(join(dir, file), 'utf8');
      const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
      expect(doc.querySelector('parsererror'), file).toBeNull();
      expect(doc.querySelector('svg'), file).toBeTruthy();
    }
  });
});

describe('graceful fallback for missing/empty image sources', () => {
  it('About showcase falls back to a placeholder when the CMS url is empty', () => {
    const about = { showcasePhotographs: [{ url: '', title: 'Empty', description: '', alt: 'Empty alt' }] };
    const { container } = render(<AboutStory about={about} openLightbox={vi.fn()} />);
    expect(container.querySelector('img')?.getAttribute('src')).toContain('/images/group-practice.svg');
  });

  it('Hero strip falls back to a placeholder when the CMS url is empty', () => {
    const hero = { stripPhotographs: [{ url: '', title: 'Empty', description: '', alt: 'Empty alt' }] };
    const { container } = render(
      <MemoryRouter>
        <HeroSection hero={hero} openLightbox={vi.fn()} />
      </MemoryRouter>,
    );
    const srcs = [...container.querySelectorAll('img')].map((img) => img.getAttribute('src'));
    expect(srcs).toContain('/images/training-hall.svg');
  });
});
