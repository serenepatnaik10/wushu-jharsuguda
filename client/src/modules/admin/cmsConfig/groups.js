export const ADMIN_GROUPS = [
  {
    title: 'Home & Navigation',
    items: [
      { key: 'hero', kind: 'singleton', label: 'Hero Section' },
      { key: 'ticker', kind: 'collection', label: 'Latest Updates Ticker' },
      { key: 'homerules', kind: 'singleton', label: 'Home Preview Rules' },
      { key: 'seo', kind: 'singleton', label: 'SEO Titles & Descriptions' },
    ],
  },
  {
    title: 'About, Members & Athletes',
    items: [
      { key: 'about', kind: 'singleton', label: 'About the Association' },
      { key: 'members', kind: 'collection', label: 'Association Members' },
      { key: 'coaches', kind: 'collection', label: 'Coaches' },
      { key: 'athletes', kind: 'collection', label: 'Registered Athletes' },
    ],
  },
  {
    title: 'Dojos & Training',
    items: [
      { key: 'dojos', kind: 'collection', label: 'Training Centres (Dojos)' },
      { key: 'sessions', kind: 'collection', label: 'Training Sessions' },
      { key: 'traininghub', kind: 'singleton', label: 'Training Hub Summary' },
    ],
  },
  {
    title: 'Achievements & Recognition',
    items: [
      { key: 'achievements', kind: 'collection', label: 'Achievement Profiles' },
      { key: 'medals', kind: 'collection', label: 'Championship Medal History' },
      { key: 'championships', kind: 'collection', label: 'Championships' },
      { key: 'awards', kind: 'collection', label: 'Awards' },
      { key: 'medalstats', kind: 'singleton', label: 'Medal Statistics & Filters' },
      { key: 'certificates', kind: 'collection', label: 'Certificates' },
      { key: 'affiliations', kind: 'collection', label: 'Affiliations' },
      { key: 'sportsbodies', kind: 'collection', label: 'Recognised Sports Bodies' },
      { key: 'partners', kind: 'singleton', label: 'Partners Summary' },
      { key: 'sponsors', kind: 'collection', label: 'Sponsors & Partners' },
    ],
  },
  {
    title: 'News, Gallery & Community',
    items: [
      { key: 'news', kind: 'collection', label: 'News Articles' },
      { key: 'photos', kind: 'collection', label: 'Gallery Photographs' },
      { key: 'videos', kind: 'collection', label: 'Gallery Videos' },
      { key: 'albums', kind: 'collection', label: 'Photo Albums' },
      { key: 'faqs', kind: 'collection', label: 'FAQs' },
      { key: 'faqconfig', kind: 'singleton', label: 'FAQ Categories' },
      { key: 'quiz', kind: 'collection', label: 'Wushu Quiz' },
    ],
  },
  {
    title: 'Contact & Enquiries',
    items: [
      { key: 'contact', kind: 'singleton', label: 'Contact Details' },
      { key: 'map', kind: 'singleton', label: 'Map Configuration' },
      { key: 'enquiryform', kind: 'singleton', label: 'Enquiry Form Settings' },
      { key: 'messages', kind: 'collection', label: 'Visitor Enquiries' },
    ],
  },
];
