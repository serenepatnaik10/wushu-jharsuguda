import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { Footer } from '../src/shared/Footer.jsx';
import { Lightbox } from '../src/shared/Lightbox.jsx';
import { safeUrl } from '../src/shared/safeUrl.js';
import { ThemeProvider } from '../src/shared/ThemeContext.jsx';

describe('client safeUrl()', () => {
  it.each([
    ['https://example.com/page?a=1', 'https://example.com/page?a=1'],
    ['http://example.com/page', 'http://example.com/page'],
    ['/images/group-practice.svg', '/images/group-practice.svg'],
    ['/uploads/general/photo.png', '/uploads/general/photo.png'],
    ['/dojos', '/dojos'],
    ['', ''],
    [null, ''],
    [undefined, ''],
    ['javascript:alert(1)', ''],
    ['JaVaScRiPt:alert(1)', ''],
    ['  javascript:alert(1)', ''],
    ['java\tscript:alert(1)', ''],
    ['data:image/svg+xml,<svg onload=alert(1)>', ''],
    ['vbscript:msgbox(1)', ''],
    ['//evil.example.com/x.png', ''],
    ['not a url', ''],
    ['images/relative.png', ''],
    ['https://exa mple.com', '']
  ])('safeUrl(%j) === %j', (value, expected) => {
    expect(safeUrl(value)).toBe(expected);
  });
});

describe('client safeUrl at render sinks', () => {
  it('Footer drops unsafe sponsor link/logo values', () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <Footer
            sponsors={[
              {
                id: 's1',
                _id: 's1',
                name: 'Unsafe Sponsor',
                category: 'Gold',
                description: 'Sponsor',
                logo: 'data:image/svg+xml,<svg onload=alert(1)>',
                websiteLink: 'javascript:alert(1)',
                showOnSite: true
              }
            ]}
            association={{ name: 'JDWA', district: 'Jharsuguda', state: 'Odisha' }}
          />
        </MemoryRouter>
      </ThemeProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: /Our Sponsors/ }));
    const link = screen.queryByText('javascript:alert(1)');
    expect(link).toBeNull();
    expect(screen.queryByAltText('Unsafe Sponsor logo')).toBeNull();
  });

  it('Footer keeps valid HTTPS sponsor links and internal logos', () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <Footer
            sponsors={[
              {
                id: 's2',
                _id: 's2',
                name: 'Good Sponsor',
                category: 'Gold',
                description: 'Sponsor',
                logo: '/images/logo-jdwa.svg',
                websiteLink: 'https://example.com/sponsor',
                showOnSite: true
              }
            ]}
            association={{ name: 'JDWA', district: 'Jharsuguda', state: 'Odisha' }}
          />
        </MemoryRouter>
      </ThemeProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: /Our Sponsors/ }));
    const link = screen.getByText('https://example.com/sponsor');
    expect(link.getAttribute('href')).toBe('https://example.com/sponsor');
    const logo = screen.getByAltText('Good Sponsor logo');
    expect(logo.getAttribute('src')).toContain('/images/logo-jdwa.svg');
  });

  it('Lightbox replaces unsafe image sources with the local fallback', () => {
    render(
      <Lightbox
        item={{ src: 'javascript:alert(1)', title: 'Unsafe photo', description: '' }}
        items={[]}
        onSelect={() => {}}
        onClose={() => {}}
      />
    );
    const img = screen.getByAltText('Unsafe photo');
    expect(img.getAttribute('src')).toContain('/images/podium.svg');
  });
});
