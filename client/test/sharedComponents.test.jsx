import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { Modal } from '../src/shared/Modal.jsx';
import { NotFoundPage } from '../src/shared/NotFoundPage.jsx';
import { SEOHead } from '../src/shared/SEOHead.jsx';

describe('NotFoundPage', () => {
  it('shows a 404 message with links home', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /go to home/i }).getAttribute('href')).toBe('/');
    expect(screen.getByRole('link', { name: /explore dojos/i }).getAttribute('href')).toBe('/dojos');
  });
});

describe('Modal accessibility', () => {
  it('renders nothing when closed', () => {
    render(
      <Modal open={false} onClose={() => {}} title="Hidden">
        <p>Secret body</p>
      </Modal>,
    );
    expect(screen.queryByText('Secret body')).toBeNull();
  });

  it('closes on Escape and shows its content when open', () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Athlete profile">
        <p>Profile body</p>
      </Modal>,
    );
    expect(screen.getByText('Profile body')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('SEOHead', () => {
  it('sets the document title and social meta tags', () => {
    // index.html ships these tags; SEOHead updates them per page.
    for (const [attr, key] of [
      ['property', 'og:title'],
      ['property', 'og:description'],
      ['name', 'twitter:title'],
      ['name', 'twitter:description'],
      ['name', 'description'],
    ]) {
      const el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    render(<SEOHead title="News" description="Latest JDWA news." />);
    expect(document.title).toContain('News | JDWA');
    expect(document.querySelector('meta[property="og:title"]')?.getAttribute('content')).toBe(document.title);
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe('Latest JDWA news.');
  });
});
