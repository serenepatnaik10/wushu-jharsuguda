import { fireEvent, render, screen } from '@testing-library/react';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { Navbar } from '../src/shared/Navbar.jsx';
import { ThemeProvider } from '../src/shared/ThemeContext.jsx';
import { HeroSection } from '../src/modules/public/home/HeroSection.jsx';
import { LatestNewsPreview } from '../src/modules/public/home/LatestNewsPreview.jsx';

function* jsxFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* jsxFiles(full);
    else if (entry.name.endsWith('.jsx')) yield full;
  }
}

describe('image performance (lazy loading, dimensions, placeholder space)', () => {
  it('every <img> in client/src declares loading, width and height', () => {
    const offenders = [];
    let total = 0;
    for (const file of jsxFiles(join(process.cwd(), 'src'))) {
      const text = readFileSync(file, 'utf8');
      for (const match of text.matchAll(/<img\b[^>]*?(?:\/>|>)/gs)) {
        total += 1;
        const tag = match[0];
        if (!/loading=/.test(tag) || !/width=/.test(tag) || !/height=/.test(tag)) {
          offenders.push(`${file}: ${tag.slice(0, 80)}`);
        }
      }
    }
    expect(total).toBeGreaterThan(30);
    expect(offenders).toEqual([]);
  });

  it('does not lazy-load the above-the-fold hero image, but lazy-loads hero strip photos', () => {
    const hero = {
      heroShowcasePhoto: '/images/photos/hero-taolu.jpg',
      heroPhotoAlt: 'Hero alt',
      stripPhotographs: [{ url: '/images/photos/sword-form.jpg', title: 'Sword', description: 'd', alt: 'Sword alt' }],
    };
    const { container } = render(
      <MemoryRouter>
        <HeroSection hero={hero} openLightbox={vi.fn()} />
      </MemoryRouter>,
    );
    const imgs = container.querySelectorAll('img');
    const heroImg = imgs[0];
    expect(heroImg.getAttribute('loading')).toBe('eager');
    expect(heroImg.getAttribute('fetchpriority')).toBe('high');
    expect(heroImg.getAttribute('width')).toBe('1200');
    expect(heroImg.getAttribute('height')).toBe('900');
    const stripImg = imgs[1];
    expect(stripImg.getAttribute('loading')).toBe('lazy');
    expect(stripImg.getAttribute('width')).toBe('800');
    expect(stripImg.getAttribute('height')).toBe('450');
  });

  it('lazy-loads below-the-fold news card images with reserved dimensions', () => {
    const { container } = render(
      <MemoryRouter>
        <LatestNewsPreview latestNews={[{ _id: 'a1', title: 'News one', category: 'General', displayMonthYear: 'Jan 2027' }]} homeRules={{}} />
      </MemoryRouter>,
    );
    const img = container.querySelector('img');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('width')).toBeTruthy();
    expect(img.getAttribute('height')).toBeTruthy();
  });
});

describe('keyboard focus visibility', () => {
  it('index.css defines a strong :focus-visible outline in the accent colour', () => {
    const css = readFileSync(join(process.cwd(), 'src/index.css'), 'utf8');
    expect(css).toMatch(/:focus-visible:not\(\[tabindex='-1'\]\)\s*\{[^}]*outline:\s*3px solid var\(--accent\)/s);
    expect(css).toMatch(/outline-offset:\s*2px/);
    expect(css).not.toMatch(/:focus\s*\{[^}]*outline:\s*none/s);
  });

  it('mobile menu closes on Escape and returns focus to the menu button', () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <Navbar brandName="JDWA" onCopyShare={vi.fn()} />
        </MemoryRouter>
      </ThemeProvider>,
    );
    const menuButton = screen.getByRole('button', { name: /open navigation menu/i });
    fireEvent.click(menuButton);
    expect(screen.getByRole('navigation', { name: /mobile navigation/i })).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('navigation', { name: /mobile navigation/i })).toBeNull();
    expect(document.activeElement).toBe(menuButton);
  });
});
