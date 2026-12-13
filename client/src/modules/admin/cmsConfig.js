export const ADMIN_GROUPS = [
  {
    title: 'Home & Navigation',
    items: [
      { key: 'hero', kind: 'singleton', label: 'Hero Section' },
      { key: 'ticker', kind: 'collection', label: 'Latest Updates Ticker' },
      { key: 'homerules', kind: 'singleton', label: 'Home Preview Rules' }
    ]
  },
  {
    title: 'About, Members & Athletes',
    items: [
      { key: 'about', kind: 'singleton', label: 'About the Association' },
      { key: 'members', kind: 'collection', label: 'Association Members' },
      { key: 'coaches', kind: 'collection', label: 'Coaches' },
      { key: 'athletes', kind: 'collection', label: 'Registered Athletes' }
    ]
  },
  {
    title: 'Dojos & Training',
    items: [
      { key: 'dojos', kind: 'collection', label: 'Training Centres (Dojos)' },
      { key: 'sessions', kind: 'collection', label: 'Training Sessions' },
      { key: 'traininghub', kind: 'singleton', label: 'Training Hub Summary' }
    ]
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
      { key: 'sponsors', kind: 'collection', label: 'Sponsors & Partners' }
    ]
  },
  {
    title: 'News, Gallery & Community',
    items: [
      { key: 'news', kind: 'collection', label: 'News Articles' },
      { key: 'photos', kind: 'collection', label: 'Gallery Photographs' },
      { key: 'videos', kind: 'collection', label: 'Gallery Videos' },
      { key: 'albums', kind: 'collection', label: 'Photo Albums' },
      { key: 'faqs', kind: 'collection', label: 'FAQs' },
      { key: 'quiz', kind: 'collection', label: 'Wushu Quiz' }
    ]
  },
  {
    title: 'Contact & Enquiries',
    items: [
      { key: 'contact', kind: 'singleton', label: 'Contact Details' },
      { key: 'map', kind: 'singleton', label: 'Map Configuration' },
      { key: 'enquiryform', kind: 'singleton', label: 'Enquiry Form Settings' },
      { key: 'messages', kind: 'collection', label: 'Visitor Enquiries' }
    ]
  }
];

export const SINGLETON_SCHEMAS = {
  hero: {
    label: 'Hero Section',
    fields: [
      { name: 'topTagline', label: 'Top tagline', type: 'text', required: true },
      { name: 'headlineLine1', label: 'Main headline (line 1)', type: 'text', required: true },
      { name: 'headlineLine2', label: 'Main headline (line 2)', type: 'text', required: true },
      { name: 'associationSubtitle', label: 'Association subtitle', type: 'text', required: true },
      { name: 'introDescription', label: 'Intro description', type: 'textarea', required: true },
      { name: 'heroShowcasePhoto', label: 'Hero showcase photo', type: 'image' },
      { name: 'heroPhotoTitle', label: 'Hero photo title', type: 'text' },
      { name: 'heroPhotoDescription', label: 'Hero photo description', type: 'textarea' },
      { name: 'heroPhotoAlt', label: 'Hero photo alternative text', type: 'text', required: true },
      { name: 'stripLocationLabel', label: 'Strip location label', type: 'text', required: true },
      { name: 'stripDisciplinesLabel', label: 'Strip disciplines label', type: 'text', required: true },
      { name: 'stripMottoLabel', label: 'Strip motto label', type: 'text', required: true },
      { name: 'stripCaption', label: 'Strip caption', type: 'text' },
      { name: 'primaryButtonLabel', label: 'Primary button label', type: 'text', required: true },
      { name: 'primaryButtonLink', label: 'Primary button link', type: 'text', required: true },
      { name: 'championshipsButtonLabel', label: 'Championships button label', type: 'text' },
      { name: 'registrationButtonLabel', label: 'Registration button label (links to Contact enquiries)', type: 'text' },
      {
        name: 'stripPhotographs',
        label: 'Hero strip photographs (each: image URL/upload, title, description, alt text)',
        type: 'photoItems'
      }
    ]
  },
  homerules: {
    label: 'Home Page Preview Rules',
    fields: [
      { name: 'latestNewsCardsShown', label: 'Latest news cards shown', type: 'number', required: true },
      { name: 'faqsShownInAccordion', label: 'FAQs shown in accordion', type: 'number', required: true },
      { name: 'awardsNamedInSummary', label: 'Awards named in summary list', type: 'number', required: true },
      { name: 'featuredRecordId', label: 'Featured record ID (optional)', type: 'text' },
      { name: 'galleryAndMemberOrder', label: 'Gallery & member order', type: 'number', required: true }
    ]
  },
  about: {
    label: 'About the Association',
    fields: [
      { name: 'sectionHeading', label: 'Section heading', type: 'text', required: true },
      { name: 'leadStatement', label: 'Lead statement', type: 'textarea', required: true },
      { name: 'ourHistory', label: 'Our history', type: 'textarea', required: true },
      { name: 'visionAndMission', label: 'Vision and mission', type: 'textarea', required: true },
      { name: 'objective01', label: 'Objective 01', type: 'text', required: true },
      { name: 'objective02', label: 'Objective 02', type: 'text', required: true },
      { name: 'objective03', label: 'Objective 03', type: 'text', required: true },
      {
        name: 'showcasePhotographs',
        label: 'Showcase photographs (each: image URL/upload, title, description, alt text)',
        type: 'photoItems'
      }
    ]
  },
  traininghub: {
    label: 'Training Hub Summary & Schedule',
    fields: [
      { name: 'panelHeading', label: 'Panel heading', type: 'text', required: true },
      { name: 'weeklySchedule', label: 'Weekly schedule', type: 'textarea', required: true },
      { name: 'monthlyScheduleAndCoaches', label: 'Monthly schedule and coaches', type: 'textarea' }
    ]
  },
  medalstats: {
    label: 'Medal Statistics & Filters',
    fields: [
      { name: 'statisticsHeading', label: 'Statistics heading', type: 'text', required: true },
      { name: 'introductoryText', label: 'Introductory text', type: 'textarea' },
      { name: 'medalFilterLabels', label: 'Medal filter labels', type: 'text', required: true },
      { name: 'searchPlaceholder', label: 'Search placeholder', type: 'text' },
      { name: 'showChampionshipAndYearFilters', label: 'Show championship & year filters', type: 'boolean' },
      { name: 'showMedalTotalsAndBreakdowns', label: 'Show medal totals & breakdowns', type: 'boolean' }
    ]
  },
  partners: {
    label: 'Partners & Supporters Summary',
    fields: [
      { name: 'partnersAndSupportersList', label: 'Partners and supporters list', type: 'textarea', required: true }
    ]
  },
  contact: {
    label: 'Association Contact Details',
    fields: [
      { name: 'sectionHeading', label: 'Section heading', type: 'text', required: true },
      { name: 'introPrompt', label: 'Intro prompt', type: 'textarea', required: true },
      { name: 'officeDetails', label: 'Association office details', type: 'textarea', required: true },
      { name: 'socialProfiles', label: 'Social profiles (one per line)', type: 'textarea', required: true },
      { name: 'locationCardDetails', label: 'Location card details', type: 'textarea', required: true },
      { name: 'officeHours', label: 'Office hours', type: 'text' }
    ]
  },
  map: {
    label: 'Map Configuration',
    fields: [
      { name: 'mapSectionHeading', label: 'Map section heading', type: 'text' },
      { name: 'mapLocation', label: 'Map bounding box (minLon,minLat,maxLon,maxLat)', type: 'text', required: true },
      { name: 'mapButtonLabel', label: 'Map button label', type: 'text' },
      { name: 'showMap', label: 'Show map on Contact page', type: 'boolean' }
    ]
  },
  enquiryform: {
    label: 'Enquiry Form Configuration',
    fields: [
      { name: 'formHeading', label: 'Form heading', type: 'text', required: true },
      { name: 'fullNameEnabled', label: 'Enable Full name field', type: 'boolean' },
      { name: 'emailEnabled', label: 'Enable Email address field', type: 'boolean' },
      { name: 'phoneEnabled', label: 'Enable Phone field', type: 'boolean' },
      { name: 'enquiryTypeOptions', label: 'Enquiry type options (one per line)', type: 'lines', required: true },
      { name: 'messageEnabled', label: 'Enable Message field', type: 'boolean' },
      { name: 'consentNote', label: 'Consent note', type: 'textarea', required: true },
      { name: 'submitButtonLabel', label: 'Submit button label', type: 'text', required: true },
      { name: 'successMessage', label: 'Success message', type: 'text', required: true },
      { name: 'recipientEmail', label: 'Recipient email', type: 'text', required: true }
    ]
  }
};

export const COLLECTION_SCHEMAS = {
  ticker: {
    label: 'Latest Updates Ticker',
    summaryField: 'message',
    badgeField: 'tag',
    fields: [
      { name: 'stripLabel', label: 'Strip label', type: 'text', defaultValue: 'LATEST UPDATES', required: true },
      { name: 'tag', label: 'Tag', type: 'select', options: ['Championship', 'Registration', 'Training', 'Camp', 'Achievements', 'Selection', 'Association', 'Competition'], required: true },
      { name: 'message', label: 'Ticker message', type: 'text', required: true },
      { name: 'clickAction', label: 'Click action', type: 'select', options: ['Open event', 'Open article', 'Open page'], required: true },
      { name: 'linkedRecordId', label: 'Linked record ID or route', type: 'text' },
      { name: 'startDate', label: 'Start date (optional, blank = immediately)', type: 'date' },
      { name: 'endDate', label: 'End date (optional, blank = no expiry)', type: 'date' },
      { name: 'priority', label: 'Priority', type: 'select', options: ['Normal', 'Important', 'Urgent'], defaultValue: 'Normal' },
      { name: 'displayOrder', label: 'Order', type: 'number', defaultValue: 1 },
      { name: 'isVisible', label: 'Show ticker item', type: 'boolean', defaultValue: true }
    ]
  },
  members: {
    label: 'Association Members',
    summaryField: 'fullName',
    badgeField: 'designation',
    fields: [
      { name: 'fullName', label: 'Full name', type: 'text', required: true },
      { name: 'designation', label: 'Designation', type: 'select', options: ['President', 'Vice President', 'General Secretary', 'Joint Secretary', 'Treasurer', 'Executive Committee'], required: true },
      { name: 'ageStatusNote', label: 'Age / status note', type: 'text', defaultValue: 'To be updated' },
      { name: 'roleBiography', label: 'Role biography', type: 'textarea', required: true },
      { name: 'contactInfo', label: 'Contact information', type: 'text', required: true },
      { name: 'profilePhoto', label: 'Profile photograph', type: 'image' },
      { name: 'profilePhotoAlt', label: 'Photo alternative text', type: 'text' },
      { name: 'displayOrder', label: 'Display order', type: 'number', defaultValue: 1 },
      { name: 'isVisible', label: 'Show member', type: 'boolean', defaultValue: true }
    ]
  },
  coaches: {
    label: 'Coaches',
    summaryField: 'coachName',
    badgeField: 'designation',
    fields: [
      { name: 'coachName', label: 'Coach name', type: 'text', required: true },
      { name: 'designation', label: 'Designation', type: 'text', required: true },
      { name: 'coachingExperience', label: 'Coaching experience', type: 'text', required: true },
      { name: 'assignedTrainingCentre', label: 'Assigned training centre', type: 'text', required: true },
      { name: 'coachingBio', label: 'Coaching bio', type: 'textarea', required: true },
      { name: 'coachPhoto', label: 'Coach photograph', type: 'image' },
      { name: 'coachPhotoAlt', label: 'Photo alternative text', type: 'text' },
      { name: 'certificationDetails', label: 'Certification details', type: 'text' },
      { name: 'displayOrder', label: 'Display order', type: 'number', defaultValue: 1 },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  athletes: {
    label: 'Registered Athletes',
    summaryField: 'fullName',
    badgeField: 'computedCategory',
    extraNote: 'Dates of birth, medical notes, guardian contacts, and identity documents are strictly private to roles with athletes.view.',
    fields: [
      { name: 'fullName', label: 'Athlete full name', type: 'text', required: true },
      { name: 'dateOfBirth', label: 'Date of birth (YYYY-MM-DD, private)', type: 'text', placeholder: '2010-05-14' },
      { name: 'centreName', label: 'Affiliated dojo / centre', type: 'text', required: true },
      { name: 'affiliatedDojoId', label: 'Linked dojo record (optional)', type: 'lookup', lookupResource: 'dojos', lookupLabel: 'name' },
      { name: 'primaryDiscipline', label: 'Primary discipline', type: 'text', required: true },
      { name: 'athletePhoto', label: 'Athlete photograph', type: 'image' },
      { name: 'athletePhotoAlt', label: 'Photo alternative text', type: 'text' },
      { name: 'publishConsent', label: 'Guardian / athlete publish consent', type: 'boolean', defaultValue: false },
      { name: 'guardianContact', label: 'Guardian contact (private)', type: 'text' },
      { name: 'medicalNotes', label: 'Medical notes (private)', type: 'textarea' },
      { name: 'identityDocumentNote', label: 'Identity document reference (private)', type: 'text' },
      { name: 'isVisible', label: 'Visible on public registry', type: 'boolean', defaultValue: true }
    ]
  },
  dojos: {
    label: 'Training Centres (Dojos)',
    summaryField: 'name',
    badgeField: 'areaTown',
    fields: [
      { name: 'centreTag', label: 'Centre tag', type: 'text', required: true },
      { name: 'name', label: 'Training centre name', type: 'text', required: true },
      { name: 'fullAddress', label: 'Full address', type: 'text', required: true },
      { name: 'areaTown', label: 'Area / town', type: 'text', required: true },
      { name: 'headCoachName', label: 'Head coach name', type: 'text', required: true },
      { name: 'contactPhone', label: 'Contact phone', type: 'text', required: true },
      { name: 'contactEmail', label: 'Contact email', type: 'text' },
      { name: 'trainingHours', label: 'Training hours', type: 'text' },
      { name: 'disciplinesOffered', label: 'Disciplines offered', type: 'select', options: ['Taolu', 'Sanda', 'Both'], defaultValue: 'Both' },
      { name: 'overview', label: 'Centre overview', type: 'textarea' },
      { name: 'facilities', label: 'Facilities', type: 'textarea' },
      { name: 'facilityPhotos', label: 'Facility photo URLs (one per line)', type: 'lines' },
      { name: 'mapLocation', label: 'Map bounding box', type: 'text' },
      { name: 'centrePhoto', label: 'Centre photograph', type: 'image' },
      { name: 'centrePhotoAlt', label: 'Photo alternative text', type: 'text' },
      { name: 'contactButtonLabel', label: 'Contact button label', type: 'text', defaultValue: 'Contact centre' },
      { name: 'publicationStatus', label: 'Publication status', type: 'select', options: ['Draft', 'Published', 'Hidden'], defaultValue: 'Published' },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  sessions: {
    label: 'Training Sessions',
    summaryField: 'title',
    badgeField: 'status',
    fields: [
      { name: 'title', label: 'Session title', type: 'text', required: true },
      { name: 'sessionDate', label: 'Session date', type: 'date', required: true },
      { name: 'timeWindow', label: 'Time window', type: 'text', required: true },
      { name: 'academyName', label: 'Academy / centre', type: 'text', required: true },
      { name: 'dojoId', label: 'Linked dojo record (optional)', type: 'lookup', lookupResource: 'dojos', lookupLabel: 'name' },
      { name: 'location', label: 'Location', type: 'text', required: true },
      { name: 'assignedCoach', label: 'Assigned coach', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'text', required: true },
      { name: 'participatingTrainees', label: 'Participating trainees', type: 'number', defaultValue: 0 },
      { name: 'status', label: 'Status', type: 'select', options: ['Upcoming', 'Completed'], defaultValue: 'Upcoming' },
      { name: 'description', label: 'Session description', type: 'textarea', required: true },
      { name: 'sessionPhoto', label: 'Session photograph', type: 'image' },
      { name: 'sessionPhotoAlt', label: 'Photo alternative text', type: 'text' },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  achievements: {
    label: 'Achievement Profiles',
    summaryField: 'athleteSummary.fullName',
    badgeField: 'primaryMedalTier',
    fields: [
      { name: 'athleteId', label: 'Linked Athlete', type: 'lookup', lookupResource: 'athletes', lookupLabel: 'fullName', required: true },
      { name: 'primaryMedalTier', label: 'Primary medal tier', type: 'select', options: ['Gold', 'Silver', 'Bronze'], required: true },
      { name: 'activeAchievementYears', label: 'Active achievement years', type: 'text', required: true },
      { name: 'achievementStory', label: 'Achievement story', type: 'textarea', required: true },
      { name: 'awardsReceived', label: 'Awards received (one per line)', type: 'lines' },
      { name: 'additionalPhotos', label: 'Additional photo URLs (one per line)', type: 'lines' },
      { name: 'certificateProofImage', label: 'Certificate / proof image', type: 'image' },
      { name: 'relatedMediaLink', label: 'Related news or video link', type: 'text' },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  medals: {
    label: 'Championship Medal History',
    summaryField: 'event',
    badgeField: 'medal',
    fields: [
      { name: 'athleteId', label: 'Athlete', type: 'lookup', lookupResource: 'athletes', lookupLabel: 'fullName', required: true },
      { name: 'championshipId', label: 'Championship', type: 'lookup', lookupResource: 'championships', lookupLabel: 'name', required: true },
      { name: 'year', label: 'Year', type: 'number', required: true },
      { name: 'event', label: 'Event', type: 'text', required: true },
      { name: 'achievementDate', label: 'Achievement date', type: 'date' },
      { name: 'medal', label: 'Medal', type: 'select', options: ['Gold', 'Silver', 'Bronze'], required: true },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  championships: {
    label: 'Championships',
    summaryField: 'name',
    badgeField: 'associationRole',
    fields: [
      { name: 'name', label: 'Championship name', type: 'text', required: true },
      { name: 'associationRole', label: 'Association role', type: 'select', options: ['Conducted', 'Participated'], required: true },
      { name: 'championshipDates', label: 'Championship dates', type: 'text', required: true },
      { name: 'venue', label: 'Venue', type: 'text', required: true },
      { name: 'cityState', label: 'City / state', type: 'text', required: true },
      { name: 'overviewDescription', label: 'Overview description', type: 'textarea', required: true },
      { name: 'eventHighlights', label: 'Event highlights', type: 'textarea', required: true },
      { name: 'championshipPhoto', label: 'Championship photograph', type: 'image' },
      { name: 'championshipPhotoAlt', label: 'Photo alternative text', type: 'text' },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  awards: {
    label: 'Awards',
    summaryField: 'awardTitle',
    badgeField: 'yearReceived',
    fields: [
      { name: 'awardTitle', label: 'Award title', type: 'text', required: true },
      { name: 'recipientName', label: 'Recipient name', type: 'text', required: true },
      { name: 'categoryRole', label: 'Category / role', type: 'text', required: true },
      { name: 'yearReceived', label: 'Year received', type: 'number', required: true },
      { name: 'associatedEvent', label: 'Associated event', type: 'text', required: true },
      { name: 'awardDescription', label: 'Award description', type: 'textarea', required: true },
      { name: 'awardPhoto', label: 'Award photograph', type: 'image' },
      { name: 'awardPhotoAlt', label: 'Photo alternative text', type: 'text' },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  certificates: {
    label: 'Certificates',
    summaryField: 'title',
    badgeField: 'borderStyle',
    fields: [
      { name: 'certificateCode', label: 'Certificate ID / code', type: 'text' },
      { name: 'title', label: 'Certificate title', type: 'text', required: true },
      { name: 'athleteName', label: 'Athlete name', type: 'text', required: true },
      { name: 'issuingOrganisation', label: 'Issuing organisation', type: 'text', required: true },
      { name: 'eventAchievement', label: 'Event / achievement', type: 'text', required: true },
      { name: 'issueDate', label: 'Issue date', type: 'date', required: true },
      { name: 'borderStyle', label: 'Certificate border style', type: 'select', options: ['Gold', 'Silver', 'Bronze', 'Champagne', 'Copper', 'Burnished copper'], defaultValue: 'Gold' },
      { name: 'certificateScanFile', label: 'Certificate scan / file', type: 'image' },
      { name: 'isDemo', label: 'Mark as DEMO record', type: 'boolean', defaultValue: true },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  affiliations: {
    label: 'Affiliations',
    summaryField: 'organisationName',
    badgeField: 'referenceNumber',
    fields: [
      { name: 'organisationName', label: 'Organisation name', type: 'text', required: true },
      { name: 'affiliationType', label: 'Affiliation type', type: 'text', required: true },
      { name: 'referenceNumber', label: 'Reference number', type: 'text', required: true },
      { name: 'affiliationDate', label: 'Affiliation date', type: 'date', required: true },
      { name: 'validityPeriod', label: 'Validity period', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'supportingDocument', label: 'Supporting document', type: 'image' },
      { name: 'isDemo', label: 'Mark as DEMO record', type: 'boolean', defaultValue: true },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  sportsbodies: {
    label: 'Recognised Sports Bodies',
    summaryField: 'bodyName',
    badgeField: 'verificationBadge',
    fields: [
      { name: 'bodyName', label: 'Body / federation name', type: 'text', required: true },
      { name: 'verificationBadge', label: 'Verification badge', type: 'select', options: ['Verified Governing Body', 'Verified National Federation', 'Verified National Framework', 'Demo Record'], required: true },
      { name: 'governanceRole', label: 'Governance role', type: 'text', required: true },
      { name: 'governanceNote', label: 'Governance note', type: 'textarea', required: true },
      { name: 'officialWebsiteUrl', label: 'Official website URL', type: 'text' },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  sponsors: {
    label: 'Sponsors & Partners',
    summaryField: 'name',
    badgeField: 'category',
    visibilityField: 'showOnSite',
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'select', options: ['Title', 'Gold', 'Supporting Sponsor', 'Training', 'Community Partner', 'Sports Body'], required: true },
      { name: 'icon', label: 'Icon', type: 'select', options: ['award', 'trophy', 'medal', 'graduation-cap', 'handshake', 'users'], defaultValue: 'award' },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'logo', label: 'Logo image', type: 'image' },
      { name: 'websiteLink', label: 'Website link', type: 'text' },
      { name: 'showOnSite', label: 'Show on site', type: 'boolean', defaultValue: false }
    ]
  },
  news: {
    label: 'News Articles',
    summaryField: 'title',
    badgeField: 'publicationStatus',
    fields: [
      { name: 'category', label: 'Article category', type: 'select', options: ['Training', 'Association', 'Achievements', 'Championships'], required: true },
      { name: 'displayMonthYear', label: 'Display month / year', type: 'text', required: true },
      { name: 'title', label: 'Article title', type: 'text', required: true },
      { name: 'shortSummary', label: 'Short summary', type: 'textarea', required: true },
      { name: 'fullArticleBody', label: 'Full article body', type: 'textarea' },
      { name: 'coverPhoto', label: 'Cover photograph', type: 'image' },
      { name: 'coverPhotoAlt', label: 'Cover photo alternative text', type: 'text' },
      { name: 'publicationDate', label: 'Publication date', type: 'date', required: true },
      { name: 'additionalPhotos', label: 'Additional photo URLs (one per line)', type: 'lines' },
      { name: 'authorSourceLabel', label: 'Author / source label', type: 'text', defaultValue: 'JDWA Editorial Team' },
      { name: 'publicationStatus', label: 'Publication status', type: 'select', options: ['Draft', 'Published', 'Archived'], defaultValue: 'Published' },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  photos: {
    label: 'Gallery Photographs',
    summaryField: 'title',
    badgeField: 'albumCategory',
    fields: [
      { name: 'albumCategory', label: 'Album category', type: 'select', options: ['Championships', 'Training', 'Awards'], required: true },
      { name: 'title', label: 'Photo title', type: 'text', required: true },
      { name: 'shortSubtitle', label: 'Short subtitle', type: 'text', required: true },
      { name: 'lightboxDescription', label: 'Lightbox description', type: 'textarea', required: true },
      { name: 'photograph', label: 'Photograph', type: 'image' },
      { name: 'altText', label: 'Alternative text', type: 'text', required: true },
      { name: 'displayOrder', label: 'Display order', type: 'number', defaultValue: 1 },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  videos: {
    label: 'Gallery Videos',
    summaryField: 'title',
    badgeField: 'duration',
    fields: [
      { name: 'title', label: 'Video title', type: 'text', required: true },
      { name: 'duration', label: 'Duration (MM:SS)', type: 'text', required: true },
      { name: 'shortSubtitle', label: 'Short subtitle', type: 'text', required: true },
      { name: 'description', label: 'Video description', type: 'textarea', required: true },
      { name: 'thumbnail', label: 'Video thumbnail', type: 'image' },
      { name: 'videoUrl', label: 'Video file or URL', type: 'text' },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  albums: {
    label: 'Photo Albums',
    summaryField: 'title',
    badgeField: 'section',
    fields: [
      { name: 'section', label: 'Section', type: 'select', options: ['Achievements', 'Recognition', 'FAQs'], required: true },
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'photograph', label: 'Photograph', type: 'image' },
      { name: 'altText', label: 'Alternative text', type: 'text', required: true },
      { name: 'displayOrder', label: 'Display order', type: 'number', defaultValue: 1 },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  messages: {
    label: 'Visitor Enquiries',
    summaryField: 'fullName',
    badgeField: 'enquiryType',
    readOnlyVisitor: true,
    fields: [
      { name: 'fullName', label: 'Full name', type: 'text' },
      { name: 'email', label: 'Email address', type: 'text' },
      { name: 'phone', label: 'Phone', type: 'text' },
      { name: 'enquiryType', label: 'Enquiry type', type: 'text' },
      { name: 'message', label: 'Message', type: 'textarea' }
    ]
  },
  faqs: {
    label: 'FAQs',
    summaryField: 'question',
    badgeField: 'category',
    fields: [
      { name: 'category', label: 'FAQ category', type: 'select', options: ['Introduction & History', 'Styles & Techniques', 'Training, Safety & Equipment', 'Competitions & Rules', 'Achievements'], required: true },
      { name: 'question', label: 'Question', type: 'text', required: true },
      { name: 'answer', label: 'Answer', type: 'textarea', required: true },
      { name: 'displayOrder', label: 'Display order', type: 'number', defaultValue: 1 },
      { name: 'publicationStatus', label: 'Publication status', type: 'select', options: ['Draft', 'Published', 'Hidden'], defaultValue: 'Published' },
      { name: 'featuredQuestion', label: 'Featured question', type: 'boolean', defaultValue: false },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  },
  quiz: {
    label: 'Wushu Quiz',
    summaryField: 'question',
    badgeField: 'difficulty',
    fields: [
      { name: 'difficulty', label: 'Difficulty level', type: 'select', options: ['Beginner', 'Intermediate', 'Advanced'], required: true },
      { name: 'question', label: 'Quiz question', type: 'text', required: true },
      { name: 'optionA', label: 'Option A', type: 'text', required: true },
      { name: 'optionB', label: 'Option B', type: 'text', required: true },
      { name: 'optionC', label: 'Option C', type: 'text', required: true },
      { name: 'optionD', label: 'Option D', type: 'text', required: true },
      { name: 'correctAnswer', label: 'Correct answer', type: 'select', options: ['A', 'B', 'C', 'D'], required: true },
      { name: 'explanation', label: 'Explanation', type: 'textarea', required: true },
      { name: 'isVisible', label: 'Visible', type: 'boolean', defaultValue: true }
    ]
  }
};
