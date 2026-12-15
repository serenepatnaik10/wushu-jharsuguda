import { env } from '../../config/env.js';
import Association from '../../models/Association.js';
import PlatformSettings from '../../models/PlatformSettings.js';
import { FixedEvent } from '../../models/ContentCollections.js';
import { DEFAULT_AGE_RULES } from '../../shared/ageCategory.js';
import { AppError } from '../../shared/errors.js';

export async function resolvePublicContext(req) {
  const slug = String(req.query.association || env.defaultAssociationSlug).toLowerCase();
  const assoc = await Association.findOne({ slug, isActive: true }).lean();
  if (!assoc) throw new AppError(404, 'Association site not found.');

  const settings = await PlatformSettings.findOne({ associationId: assoc._id }).lean();
  const ageRules = settings?.ageCategoryRules || DEFAULT_AGE_RULES;
  return { assoc, settings, ageRules };
}

export function computeStatsFromRecords(championships, medalRecords) {
  let gold = 0;
  let silver = 0;
  let bronze = 0;
  for (const m of medalRecords) {
    if (m.medal === 'Gold') gold += 1;
    else if (m.medal === 'Silver') silver += 1;
    else if (m.medal === 'Bronze') bronze += 1;
  }
  const conducted = championships.filter((c) => c.associationRole === 'Conducted').length;
  const participated = championships.length;
  return {
    conducted,
    participated,
    gold,
    silver,
    bronze,
    totalMedals: gold + silver + bronze,
  };
}

export async function loadFixedEvents(associationId) {
  const events = await FixedEvent.find({ associationId, isVisible: true }).sort({ displayOrder: 1, date: 1 }).lean();
  return events.map((event) => ({ ...event, id: event.eventKey || String(event._id) }));
}
