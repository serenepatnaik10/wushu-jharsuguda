/**
 * Canonical permission catalog (page.action) aligned with PRD Section 7.
 * Features always check a permission string — never a role name.
 */

export const SECTION_SPECS = [
  { key: 'hero', label: 'Hero Section', type: 'one', actions: ['view', 'edit'], assocAdminDefault: true },
  { key: 'ticker', label: 'Latest Updates Ticker', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'about', label: 'About the Association', type: 'one', actions: ['view', 'edit'], assocAdminDefault: true },
  { key: 'members', label: 'Association Members', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'coaches', label: 'Coaches', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'athletes', label: 'Registered Athletes', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'dojos', label: 'Training Centres (Dojos)', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'sessions', label: 'Training Sessions', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'traininghub', label: 'Training Hub Summary', type: 'one', actions: ['view', 'edit'], assocAdminDefault: true },
  { key: 'achievements', label: 'Achievement Profiles', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'medals', label: 'Championship Medal History', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'championships', label: 'Championships', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'awards', label: 'Awards', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'medalstats', label: 'Medal Statistics & Filters', type: 'one', actions: ['view', 'edit'], assocAdminDefault: true },
  { key: 'certificates', label: 'Certificates', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'affiliations', label: 'Affiliations', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'sportsbodies', label: 'Recognised Sports Bodies', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'partners', label: 'Partners Summary', type: 'one', actions: ['view', 'edit'], assocAdminDefault: true },
  { key: 'sponsors', label: 'Sponsors & Partners', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'news', label: 'News Articles', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'photos', label: 'Gallery Photographs', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'videos', label: 'Gallery Videos', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'albums', label: 'Photo Albums', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'contact', label: 'Contact Details', type: 'one', actions: ['view', 'edit'], assocAdminDefault: true },
  { key: 'map', label: 'Map Configuration', type: 'one', actions: ['view', 'edit'], assocAdminDefault: true },
  { key: 'enquiryform', label: 'Enquiry Form Settings', type: 'one', actions: ['view', 'edit'], assocAdminDefault: true },
  { key: 'messages', label: 'Visitor Enquiry Messages', type: 'visitor', actions: ['view', 'delete'], assocAdminDefault: true },
  { key: 'faqs', label: 'FAQs', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'quiz', label: 'Wushu Quiz', type: 'many', actions: ['view', 'create', 'edit', 'hide', 'delete'], assocAdminDefault: true },
  { key: 'homerules', label: 'Home Page Preview Rules', type: 'one', actions: ['view', 'edit'], assocAdminDefault: true },
  // Platform & admin governance permissions
  { key: 'media', label: 'Media Uploads', type: 'platform', actions: ['upload'], assocAdminDefault: true },
  { key: 'users', label: 'Admin Users', type: 'platform', actions: ['view', 'create', 'edit', 'delete'], assocAdminDefault: false },
  { key: 'roles', label: 'Roles & Permissions', type: 'platform', actions: ['view', 'create', 'edit', 'delete'], assocAdminDefault: false },
  { key: 'settings', label: 'Platform Settings', type: 'settings', actions: ['view', 'edit'], assocAdminDefault: false },
  { key: 'audit', label: 'Audit Log', type: 'platform', actions: ['view'], assocAdminDefault: false }
];

export const ALL_PERMISSIONS = SECTION_SPECS.flatMap((section) =>
  section.actions.map((action) => `${section.key}.${action}`)
);

export const ASSOCIATION_ADMIN_PERMISSIONS = SECTION_SPECS
  .filter((s) => s.assocAdminDefault)
  .flatMap((s) => s.actions.map((a) => `${s.key}.${a}`));

export const DEFAULT_ROLES = [
  {
    name: 'Platform Admin',
    description: 'Full platform governance across associations, roles, users, settings, audit logs, and all content.',
    isPlatformScope: true,
    isSystem: true,
    permissions: ALL_PERMISSIONS
  },
  {
    name: 'Association Admin (Secretary)',
    description: 'Full association content management for their own district, including dojo and athlete deletion.',
    isPlatformScope: false,
    isSystem: false,
    permissions: ASSOCIATION_ADMIN_PERMISSIONS
  },
  {
    name: 'Coach',
    description: 'Manages training centres, training sessions, athlete view, and achievement viewing (cannot delete dojos or edit members).',
    isPlatformScope: false,
    isSystem: false,
    permissions: [
      'dojos.view', 'dojos.edit',
      'sessions.view', 'sessions.create', 'sessions.edit', 'sessions.hide',
      'traininghub.view', 'traininghub.edit',
      'athletes.view',
      'achievements.view', 'medals.view', 'championships.view'
    ]
  },
  {
    name: 'Media Volunteer',
    description: 'Manages gallery photographs, videos, photo albums, and news drafts without access to private athlete DOBs or member lists.',
    isPlatformScope: false,
    isSystem: false,
    permissions: [
      'media.upload',
      'photos.view', 'photos.create', 'photos.edit', 'photos.hide',
      'videos.view', 'videos.create', 'videos.edit', 'videos.hide',
      'albums.view', 'albums.create', 'albums.edit', 'albums.hide',
      'news.view', 'news.create', 'news.edit'
    ]
  },
  {
    name: 'Office Helper',
    description: 'Views and updates registered athlete records (without delete), views enquiries and FAQs.',
    isPlatformScope: false,
    isSystem: false,
    permissions: [
      'athletes.view', 'athletes.create', 'athletes.edit',
      'dojos.view', 'messages.view', 'faqs.view'
    ]
  }
];
