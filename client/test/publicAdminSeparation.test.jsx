import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App.jsx';
import { getSite } from '../src/services/publicApi.js';
import { Footer } from '../src/shared/Footer.jsx';
import { Navbar } from '../src/shared/Navbar.jsx';
import { NotFoundPage } from '../src/shared/NotFoundPage.jsx';
import { ThemeProvider } from '../src/shared/ThemeContext.jsx';

vi.mock('../src/services/publicApi.js', () => ({
  getSite: vi.fn()
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getSite).mockResolvedValue({
    association: { name: 'JDWA', shortCode: 'JDWA', district: 'Jharsuguda', state: 'Odisha' },
    settings: { siteBrandName: 'JDWA' },
    ticker: [],
    sponsors: [],
    hasDemoContent: false
  });
});

function renderWithProviders(ui) {
  return render(
    <ThemeProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </ThemeProvider>
  );
}

describe('public visitor/admin separation', () => {
  it('Navbar shows no Admin button or Admin Portal link (desktop or mobile)', () => {
    renderWithProviders(<Navbar brandName="JDWA" onCopyShare={() => {}} />);
    expect(screen.queryByText('Admin')).toBeNull();
    expect(screen.queryByText('Admin Portal')).toBeNull();
    expect(document.querySelectorAll('a[href="/admin"]').length).toBe(0);

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    expect(screen.queryByText(/Admin/)).toBeNull();
    expect(document.querySelectorAll('a[href="/admin"]').length).toBe(0);
  });

  it('Footer shows no Admin Portal link and no admin management note', () => {
    renderWithProviders(
      <Footer sponsors={[]} association={{ name: 'JDWA', district: 'Jharsuguda', state: 'Odisha' }} />
    );
    expect(screen.queryByText('Admin Portal')).toBeNull();
    expect(screen.queryByText(/Admin Panel/)).toBeNull();
    expect(document.querySelectorAll('a[href="/admin"]').length).toBe(0);
  });

  it('404 page shows no Admin Portal link', () => {
    renderWithProviders(<NotFoundPage />);
    expect(screen.queryByText('Admin Portal')).toBeNull();
    expect(document.querySelectorAll('a[href="/admin"]').length).toBe(0);
  });

  it('public Home route renders without any Admin link', async () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(await screen.findByText('Jharsuguda Wushu')).toBeTruthy();
    expect(screen.queryByText(/Admin Portal/)).toBeNull();
    expect(document.querySelectorAll('a[href="/admin"]').length).toBe(0);
  });

  it('directly opening/bookmarking /admin still reaches the admin login', async () => {
    window.history.pushState({}, '', '/admin');
    render(<App />);
    expect(await screen.findByRole('button', { name: 'Sign in to Admin Panel' })).toBeTruthy();
  });
});
