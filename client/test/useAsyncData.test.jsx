import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AchievementsPage } from '../src/modules/public/AchievementsPage.jsx';
import { getAchievements, getSite } from '../src/services/publicApi.js';
import { Footer } from '../src/shared/Footer.jsx';
import { LoadState } from '../src/shared/LoadState.jsx';
import { PublicLayout } from '../src/shared/PublicLayout.jsx';
import { ThemeProvider } from '../src/shared/ThemeContext.jsx';
import { useAsyncData } from '../src/shared/useAsyncData.js';

vi.mock('../src/services/publicApi.js', () => ({
  getSite: vi.fn(),
  getAchievements: vi.fn()
}));

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const emptyAchievements = {
  athleteProfiles: [],
  stats: {},
  medalStatsConfig: {},
  championships: [],
  awards: [],
  certificates: [],
  affiliations: [],
  sportsBodies: [],
  partnersSummary: {},
  albums: []
};

function renderAchievements() {
  function Layout() {
    return <Outlet context={{ openLightbox: vi.fn() }} />;
  }
  return render(
        <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<AchievementsPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useAsyncData', () => {
  it('returns data after a successful request', async () => {
    const loader = vi.fn().mockResolvedValue({ ok: true });
    const { result } = renderHook(() => useAsyncData(loader, []));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.data).toEqual({ ok: true }));
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('retry re-runs the loader after an error without remounting', async () => {
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce('recovered');
    const { result } = renderHook(() => useAsyncData(loader, []));
    await waitFor(() => expect(result.current.error?.message).toBe('boom'));
    expect(result.current.loading).toBe(false);

    await act(async () => {
      await result.current.retry();
    });
    expect(loader).toHaveBeenCalledTimes(2);
    expect(result.current.data).toBe('recovered');
    expect(result.current.error).toBeNull();
  });

  it('ignores results from a superseded request', async () => {
    const first = deferred();
    const second = deferred();
    const loader = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    const { result } = renderHook(() => useAsyncData(loader, []));

    act(() => {
      void result.current.retry();
    });
    await act(async () => {
      second.resolve('second');
    });
    await waitFor(() => expect(result.current.data).toBe('second'));

    await act(async () => {
      first.resolve('first');
    });
    expect(result.current.data).toBe('second');
  });

  it('safely ignores completion after unmount', async () => {
    const pending = deferred();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { unmount } = renderHook(() => useAsyncData(() => pending.promise, []));
    unmount();
    pending.resolve('late');
    await new Promise((resolve) => setTimeout(resolve, 0));
    const actWarnings = consoleError.mock.calls.filter((args) =>
      String(args[0]).includes('not wrapped in act')
    );
    expect(actWarnings).toHaveLength(0);
    consoleError.mockRestore();
  });
});

describe('LoadState', () => {
  it('shows the loading message while loading', () => {
    render(<LoadState loading loadingMessage="Loading things…" />);
    expect(screen.getByText('Loading things…')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows the error and calls retry from the Try again button', () => {
    const retry = vi.fn();
    render(<LoadState error={new Error('Network down')} retry={retry} />);
    expect(screen.getByText('Network down')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when neither loading nor error', () => {
    const { container } = render(<LoadState />);
    expect(container.firstChild).toBeNull();
  });
});

describe('AchievementsPage data states', () => {
  it('shows a loading message while fetching', () => {
    vi.mocked(getAchievements).mockReturnValue(new Promise(() => {}));
    renderAchievements();
    expect(screen.getByText('Loading achievements…')).toBeTruthy();
  });

  it('shows an error and Try again loads content without a page reload', async () => {
    vi.mocked(getAchievements)
      .mockRejectedValueOnce(new Error('Failed to fetch'))
      .mockResolvedValueOnce(emptyAchievements);
    renderAchievements();

    expect(await screen.findByText(/Unable to load achievements/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Championships & Medal Statistics')).toBeTruthy();
    expect(vi.mocked(getAchievements)).toHaveBeenCalledTimes(2);
  });
});

describe('PublicLayout site failure', () => {
  it('keeps Navbar and Footer visible and offers Try again in the main section', async () => {
    vi.mocked(getSite).mockRejectedValue(new Error('Failed to fetch'));
    render(
      <ThemeProvider>
    <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<div>Page body</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    );

    expect(await screen.findByText(/Unable to load the association website/)).toBeTruthy();
    expect(screen.queryByText('Admin Portal')).toBeNull();
    expect(screen.getByText('Jharsuguda District Wushu Association')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
    expect(screen.queryByText('Page body')).toBeNull();
  });
});

describe('Footer share timer', () => {
  it('clears the copied timer on unmount', async () => {
    vi.useFakeTimers();
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) }
    });
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { unmount } = render(
      <ThemeProvider>
        <MemoryRouter>
          <Footer sponsors={[]} association={{ name: 'JDWA', district: 'Jharsuguda', state: 'Odisha' }} />
        </MemoryRouter>
      </ThemeProvider>
    );
    fireEvent.click(screen.getByRole('button', { name: /Copy website link/ }));
    await act(async () => {});
    expect(screen.getByText('Link copied')).toBeTruthy();
    unmount();
    act(() => {
      vi.runAllTimers();
    });
    const actWarnings = consoleError.mock.calls.filter((args) =>
      String(args[0]).includes('not wrapped in act')
    );
    expect(actWarnings).toHaveLength(0);
    consoleError.mockRestore();
  });
});
