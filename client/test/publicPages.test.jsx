import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AboutPage } from '../src/modules/public/AboutPage.jsx';
import { ArticleDetailPage } from '../src/modules/public/ArticleDetailPage.jsx';
import { CommunityPage } from '../src/modules/public/CommunityPage.jsx';
import { ContactPage } from '../src/modules/public/ContactPage.jsx';
import { DojosPage } from '../src/modules/public/DojosPage.jsx';
import { FaqsPage } from '../src/modules/public/FaqsPage.jsx';
import { GalleryPage } from '../src/modules/public/GalleryPage.jsx';
import { NewsPage } from '../src/modules/public/NewsPage.jsx';
import { getAbout, getArticle, getContact, getDojos, getFaqs, getGallery, getNews, getQuiz } from '../src/services/publicApi.js';

vi.mock('../src/services/publicApi.js', () => ({
  getSite: vi.fn(),
  getAbout: vi.fn(),
  getAchievements: vi.fn(),
  getDojos: vi.fn(),
  getGallery: vi.fn(),
  getNews: vi.fn(),
  getArticle: vi.fn(),
  getFaqs: vi.fn(),
  getQuiz: vi.fn(),
  getContact: vi.fn(),
  sendEnquiry: vi.fn(),
}));

function Layout() {
  return (
    <Outlet
      context={{
        openLightbox: vi.fn(),
        siteData: { association: { name: 'JDWA' }, settings: {} },
      }}
    />
  );
}

function renderPage(element, { entry = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={element} />
          <Route path="news/:id" element={element} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

async function expectThreeStates({ mockFn, element, entry, fixture, loadingText, errorPattern, successText }) {
  vi.mocked(mockFn).mockReturnValueOnce(new Promise(() => {}));
  const first = renderPage(element, { entry });
  expect(screen.getByText(loadingText)).toBeTruthy();
  first.unmount();
  vi.mocked(mockFn).mockClear();

  vi.mocked(mockFn).mockRejectedValueOnce(new Error('Failed to fetch')).mockResolvedValueOnce(fixture);
  renderPage(element, { entry });
  expect(await screen.findByText(errorPattern)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText(successText)).toBeTruthy();
  expect(vi.mocked(mockFn)).toHaveBeenCalledTimes(2);
}

describe('public pages load/error/retry/success states', () => {
  it('About page', async () => {
    await expectThreeStates({
      mockFn: getAbout,
      element: <AboutPage />,
      fixture: {
        about: { sectionHeading: 'About Test Heading', leadStatement: 'Lead', ourHistory: 'History' },
        members: [
          {
            _id: 'm1',
            fullName: 'Test Member',
            designation: 'President',
            roleBiography: 'Member biography',
            contactInfo: 'contact',
            isDemo: true,
          },
        ],
        coaches: [],
        athletes: [],
        showcasePhotographs: [],
        ageReferenceYear: 2026,
      },
      loadingText: 'Loading association profile…',
      errorPattern: /Unable to load the association profile/,
      successText: 'Test Member',
    });
  });

  it('Community page', async () => {
    await expectThreeStates({
      mockFn: getQuiz,
      element: <CommunityPage />,
      fixture: {
        questions: [
          {
            _id: 'q1',
            question: 'What does Sanda emphasize?',
            optionA: 'Striking and throws',
            optionB: 'Forms only',
            optionC: 'Weapons forms',
            optionD: 'Dance routines',
            correctAnswer: 'A',
            explanation: 'Sanda combines kicking, punching and throwing.',
            difficulty: 'Beginner',
          },
        ],
      },
      loadingText: 'Loading Wushu quiz…',
      errorPattern: /Unable to load the Wushu quiz/,
      successText: /What does Sanda emphasize\?/,
    });
  });

  it('Contact page', async () => {
    await expectThreeStates({
      mockFn: getContact,
      element: <ContactPage />,
      fixture: {
        contact: {
          sectionHeading: 'Contact Test Heading',
          introPrompt: 'Prompt text',
          officeDetails: 'Office details',
          socialProfiles: 'https://example.com/social',
          locationCardDetails: 'Location details',
          officeHours: '9 AM - 5 PM',
        },
        enquiryConfig: {
          formHeading: 'Send an enquiry',
          enquiryTypeOptions: ['General'],
          fullNameEnabled: true,
          emailEnabled: true,
          phoneEnabled: true,
          messageEnabled: true,
          consentNote: 'Consent note text',
          submitButtonLabel: 'Send',
          successMessage: 'Sent successfully',
        },
        mapConfig: {
          mapSectionHeading: 'Find us',
          mapLocation: '83.98,21.84',
          mapButtonLabel: 'Open map',
          showMap: false,
        },
      },
      loadingText: 'Loading contact details…',
      errorPattern: /Unable to load contact details/,
      successText: 'Contact Test Heading',
    });
  });

  it('Dojos page', async () => {
    await expectThreeStates({
      mockFn: getDojos,
      element: <DojosPage />,
      fixture: {
        dojos: [
          {
            _id: 'd1',
            name: 'Test Dojo Centre',
            centreTag: 'HQ',
            fullAddress: '1 Test Street',
            areaTown: 'Jharsuguda',
            headCoachName: 'Coach Test',
            contactPhone: '9999999999',
            centrePhoto: '',
            facilityPhotos: [],
            disciplinesOffered: 'Both',
            isVisible: true,
          },
        ],
        sessions: [],
        trainingHub: {
          panelHeading: 'Training Hub',
          weeklySchedule: 'Mon to Sat',
          monthlyScheduleAndCoaches: 'Monthly',
        },
        computedSummary: {},
      },
      loadingText: 'Loading training centres…',
      errorPattern: /Unable to load training centres/,
      successText: 'Test Dojo Centre',
    });
  });

  it('FAQs page', async () => {
    await expectThreeStates({
      mockFn: getFaqs,
      element: <FaqsPage />,
      fixture: {
        faqs: [
          {
            _id: 'f1',
            question: 'What is Wushu?',
            answer: 'Wushu is Chinese martial arts.',
            category: 'Introduction & History',
            isDemo: true,
          },
        ],
        albums: [],
      },
      loadingText: 'Loading FAQs…',
      errorPattern: /Unable to load FAQs/,
      successText: 'What is Wushu?',
    });
  });

  it('Gallery page', async () => {
    await expectThreeStates({
      mockFn: getGallery,
      element: <GalleryPage />,
      fixture: {
        photos: [
          {
            _id: 'p1',
            title: 'Test Photo Title',
            photograph: '/images/photos/medal-ceremony.jpg',
            altText: 'Test photo',
            albumCategory: 'Training',
            isDemo: true,
          },
        ],
        videos: [],
      },
      loadingText: 'Loading gallery…',
      errorPattern: /Unable to load the gallery/,
      successText: 'Test Photo Title',
    });
  });

  it('News page', async () => {
    await expectThreeStates({
      mockFn: getNews,
      element: <NewsPage />,
      fixture: {
        articles: [
          {
            _id: 'n1',
            id: 'n1',
            title: 'Test News Title',
            shortSummary: 'Summary text',
            category: 'Training',
            displayMonthYear: 'January 2027',
            publicationDate: '2027-01-05',
            coverPhoto: '',
            isDemo: true,
          },
        ],
        fixedEvents: [],
        showEventsCalendarPublic: true,
      },
      loadingText: 'Loading news and events…',
      errorPattern: /Unable to load news and events/,
      successText: 'Test News Title',
    });
  });

  it('Article Detail page', async () => {
    await expectThreeStates({
      mockFn: getArticle,
      element: <ArticleDetailPage />,
      entry: '/news/n1',
      fixture: {
        article: {
          _id: 'n1',
          title: 'Test Article Title',
          category: 'Training',
          publicationDate: '2027-01-05',
          displayMonthYear: 'January 2027',
          shortSummary: 'Summary text',
          fullArticleBody: 'Article body paragraphs here.',
          coverPhoto: '',
          additionalPhotos: [],
          authorSourceLabel: 'JDWA Editorial Team',
        },
      },
      loadingText: 'Loading article…',
      errorPattern: /Unable to load this article/,
      successText: 'Article body paragraphs here.',
    });
  });
});
