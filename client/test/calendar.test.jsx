import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { Calendar } from '../src/modules/public/news/Calendar.jsx';
import { NewsSection } from '../src/modules/public/news/NewsSection.jsx';

const istToday = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit' }).format(new Date());
const [istYear, istMonth] = istToday.split('-');
const dayIso = (day) => `${istYear}-${istMonth}-${String(day).padStart(2, '0')}`;

const events = [
  { id: 'upcoming-1', date: dayIso(25), title: 'Upcoming Event', status: 'upcoming', time: '10:00', venue: 'Hall A', desc: 'Future desc' },
  { id: 'completed-1', date: dayIso(5), title: 'Completed Event', status: 'completed', time: '09:00', venue: 'Hall B', desc: 'Past desc' },
  { id: 'today-1', date: dayIso(15), title: 'Today Event', status: 'ongoing', time: '08:00', venue: 'Hall C', desc: 'Today desc' },
];

const article = { _id: 'a1', title: 'Sample Article', category: 'Training', displayMonthYear: 'December 2026', shortSummary: 'Summary' };

describe('News Calendar (reusable Calendar component)', () => {
  it('directly displays the calendar at /news?tab=calendar and hides the news list', () => {
    render(
      <MemoryRouter initialEntries={['/news?tab=calendar']}>
        <NewsSection articles={[article]} fixedEvents={events} showCalendar />
      </MemoryRouter>,
    );
    expect(screen.getByText('Selected Date')).toBeTruthy();
    expect(screen.queryByText('Sample Article')).toBeNull();
  });

  it('shows the normal news listing at /news', () => {
    render(
      <MemoryRouter initialEntries={['/news']}>
        <NewsSection articles={[article]} fixedEvents={events} showCalendar />
      </MemoryRouter>,
    );
    expect(screen.getByText('Sample Article')).toBeTruthy();
    expect(screen.queryByText('Selected Date')).toBeNull();
  });

  it('switching to the Calendar tab updates the URL and shows the calendar', () => {
    render(
      <MemoryRouter initialEntries={['/news']}>
        <NewsSection articles={[]} fixedEvents={events} showCalendar />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Calendar/ }));
    expect(screen.getByText('Selected Date')).toBeTruthy();
  });

  it('filters events by completed, upcoming and ongoing status', () => {
    render(
      <MemoryRouter>
        <Calendar fixedEvents={events} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Completed Events' }));
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    expect(screen.getByText('Completed Event')).toBeTruthy();
    expect(screen.queryByText('Upcoming Event')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Upcoming Events' }));
    fireEvent.click(screen.getByRole('button', { name: '25' }));
    expect(screen.getByText('Upcoming Event')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Ongoing Events' }));
    fireEvent.click(screen.getByRole('button', { name: '15' }));
    expect(screen.getByText('Today Event')).toBeTruthy();
  });

  it('selecting a date shows only that date\u2019s events', () => {
    render(
      <MemoryRouter>
        <Calendar fixedEvents={events} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: '5' }));
    expect(screen.getByText(dayIso(5))).toBeTruthy();
    expect(screen.getByText('Completed Event')).toBeTruthy();
    expect(screen.queryByText('Upcoming Event')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '25' }));
    expect(screen.getByText(dayIso(25))).toBeTruthy();
    expect(screen.getByText('Upcoming Event')).toBeTruthy();
  });

  it('opens the calendar on the month of the next upcoming event', () => {
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth() + 2, 15);
    const iso = `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-15`;
    const monthName = target.toLocaleDateString('en-US', { month: 'long' });
    render(
      <MemoryRouter initialEntries={['/news?tab=calendar']}>
        <Calendar fixedEvents={[{ id: 'e1', date: iso, title: 'Future Event', status: 'upcoming', time: '10:00', venue: 'Hall', desc: 'Desc' }]} />
      </MemoryRouter>,
    );
    expect(screen.getByText(`${monthName} ${target.getFullYear()}`)).toBeTruthy();
    expect(screen.getByText(iso)).toBeTruthy();
    expect(screen.getByText('Future Event')).toBeTruthy();
  });

  it('opens the calendar on the current month when there are no upcoming events', () => {
    const now = new Date();
    const monthName = now.toLocaleDateString('en-US', { month: 'long' });
    render(
      <MemoryRouter initialEntries={['/news?tab=calendar']}>
        <Calendar fixedEvents={[]} />
      </MemoryRouter>,
    );
    expect(screen.getByText(`${monthName} ${now.getFullYear()}`)).toBeTruthy();
  });
});
