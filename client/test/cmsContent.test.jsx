import { render, screen } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FaqsPage } from '../src/modules/public/FaqsPage.jsx';
import { LatestNewsPreview } from '../src/modules/public/home/LatestNewsPreview.jsx';
import { getFaqs } from '../src/services/publicApi.js';

vi.mock('../src/services/publicApi.js', () => ({
  getFaqs: vi.fn(),
}));

function Layout() {
  return <Outlet context={{ openLightbox: vi.fn(), siteData: { seo: { faqsTitle: 'Custom FAQs', faqsDescription: 'Custom desc' } } }} />;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Fix 14 CMS-managed public content', () => {
  it('shows the admin-changed Home latest-news heading from homeRules', () => {
    render(
      <MemoryRouter>
        <LatestNewsPreview latestNews={[]} homeRules={{ latestNewsEyebrow: '02 / NEWS', latestNewsHeading: 'Admin Changed Heading', latestNewsLinkLabel: 'All News' }} />
      </MemoryRouter>,
    );
    expect(screen.getByText('Admin Changed Heading')).toBeTruthy();
    expect(screen.getByText('All News')).toBeTruthy();
  });

  it('does not restore the old hardcoded heading when the CMS heading is cleared', () => {
    render(
      <MemoryRouter>
        <LatestNewsPreview latestNews={[]} homeRules={{ latestNewsEyebrow: '', latestNewsHeading: '', latestNewsLinkLabel: '' }} />
      </MemoryRouter>,
    );
    expect(screen.queryByText('The latest from the mat.')).toBeNull();
    expect(screen.queryByText('All News & Calendar')).toBeNull();
  });

  it('uses FAQ categories from the API instead of a hardcoded list', async () => {
    vi.mocked(getFaqs).mockResolvedValue({
      faqs: [{ _id: 'f1', question: 'Q?', answer: 'A.', category: 'Custom Category' }],
      albums: [],
      categories: ['Custom Category'],
    });
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<FaqsPage />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect((await screen.findAllByText('Custom Category')).length).toBeGreaterThan(0);
    expect(screen.queryByText('Introduction & History')).toBeNull();
  });
});
