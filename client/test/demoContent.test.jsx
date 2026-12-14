import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { DemoLabel } from '../src/shared/DemoLabel.jsx';
import { PublicLayout } from '../src/shared/PublicLayout.jsx';
import { ThemeProvider } from '../src/shared/ThemeContext.jsx';
import { apiRequest } from '../src/shared/api.js';

vi.mock('../src/shared/api.js', () => ({ apiRequest: vi.fn() }));

const BANNER_TEXT = 'This site is showing sample content.';

function mockSiteData(hasDemoContent) {
  vi.mocked(apiRequest).mockResolvedValue({
    association: { name: 'JDWA', shortCode: 'JDWA', district: 'Jharsuguda', state: 'Odisha' },
    settings: { siteBrandName: 'JDWA', defaultTheme: 'dark' },
    ticker: [],
    sponsors: [],
    hasDemoContent,
  });
}

function renderLayout() {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<div>Public page body</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe('DemoLabel', () => {
  it('renders the Sample label', () => {
    render(<DemoLabel />);
    expect(screen.getByText('Sample')).toBeTruthy();
  });
});

describe('sample content banner (PublicLayout)', () => {
  it('shows the banner on public pages while demo records exist', async () => {
    mockSiteData(true);
    renderLayout();
    expect(await screen.findByText(BANNER_TEXT)).toBeTruthy();
    expect(screen.getByText('Public page body')).toBeTruthy();
  });

  it('hides the banner when no demo records exist', async () => {
    mockSiteData(false);
    renderLayout();
    expect(await screen.findByText('Public page body')).toBeTruthy();
    expect(screen.queryByText(BANNER_TEXT)).toBeNull();
  });
});
