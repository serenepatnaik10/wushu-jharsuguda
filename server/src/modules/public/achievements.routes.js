import { Router } from 'express';
import { asyncHandler } from '../../shared/errors.js';
import { MedalStatsConfig, PartnersSummary } from '../../models/ContentSingletons.js';
import { AchievementProfile, Affiliation, Award, Certificate, Championship, MedalRecord, PhotoAlbum, SportsBody } from '../../models/ContentCollections.js';
import { resolvePublicContext, computeStatsFromRecords } from './publicContext.js';
import { computeAthletePublicSummary } from '../../shared/ageCategory.js';

const router = Router();

router.get(
  '/achievements',
  asyncHandler(async (req, res) => {
    const { assoc, ageRules } = await resolvePublicContext(req);
    const associationId = assoc._id;

    const [profiles, medals, championships, awards, medalStatsConfig, certificates, affiliations, sportsBodies, partnersSummary, albums] = await Promise.all([
      AchievementProfile.find({ associationId, isVisible: true }).populate('athleteId', 'fullName dateOfBirth centreName primaryDiscipline athletePhoto athletePhotoAlt publishConsent isDemo').lean(),
      MedalRecord.find({ associationId, isVisible: true }).populate('athleteId', 'fullName').populate('championshipId', 'name').sort({ year: -1 }).lean(),
      Championship.find({ associationId, isVisible: true }).lean(),
      Award.find({ associationId, isVisible: true }).sort({ yearReceived: -1 }).lean(),
      MedalStatsConfig.findOne({ associationId }).lean(),
      Certificate.find({ associationId, isVisible: true }).sort({ issueDate: -1 }).lean(),
      Affiliation.find({ associationId, isVisible: true }).sort({ affiliationDate: -1 }).lean(),
      SportsBody.find({ associationId, isVisible: true }).lean(),
      PartnersSummary.findOne({ associationId }).lean(),
      PhotoAlbum.find({ associationId, isVisible: true, section: { $in: ['Achievements', 'Recognition'] } })
        .sort({ displayOrder: 1 })
        .lean(),
    ]);

    const medalsByAthlete = new Map();
    const resultsByChampionship = new Map();

    for (const m of medals) {
      const athId = String(m.athleteId?._id || m.athleteId || '');
      const champId = String(m.championshipId?._id || m.championshipId || '');
      const champName = m.championshipId?.name || '';
      const athName = m.athleteId?.fullName || '';

      if (athId) {
        if (!medalsByAthlete.has(athId)) medalsByAthlete.set(athId, []);
        medalsByAthlete.get(athId).push({
          id: String(m._id),
          championshipId: champId,
          championshipName: champName,
          year: m.year,
          event: m.event,
          achievementDate: m.achievementDate,
          medal: m.medal,
        });
      }
      if (champId) {
        if (!resultsByChampionship.has(champId)) resultsByChampionship.set(champId, []);
        resultsByChampionship.get(champId).push(`${athName} (${m.medal} - ${m.event})`);
      }
    }

    const athleteProfiles = profiles
      .filter((p) => p.athleteId && typeof p.athleteId === 'object')
      .map((p) => {
        const ath = p.athleteId;
        const safeAth = computeAthletePublicSummary(ath, ageRules);
        const history = medalsByAthlete.get(safeAth.id) || [];
        const counts = history.reduce(
          (acc, h) => {
            if (h.medal === 'Gold') acc.gold += 1;
            else if (h.medal === 'Silver') acc.silver += 1;
            else if (h.medal === 'Bronze') acc.bronze += 1;
            return acc;
          },
          { gold: 0, silver: 0, bronze: 0 },
        );
        return {
          id: String(p._id),
          athleteId: safeAth.id,
          name: safeAth.fullName,
          discipline: safeAth.primaryDiscipline,
          category: safeAth.computedCategory,
          centreName: safeAth.centreName,
          photo: safeAth.athletePhoto,
          photoAlt: safeAth.athletePhotoAlt,
          primaryMedalTier: p.primaryMedalTier,
          isDemo: Boolean(p.isDemo || safeAth.isDemo),
          activeAchievementYears: p.activeAchievementYears,
          achievementStory: p.achievementStory,
          awardsReceived: p.awardsReceived || [],
          additionalPhotos: safeAth.publishConsent ? p.additionalPhotos || [] : [],
          certificateProofImage: p.certificateProofImage,
          relatedMediaLink: p.relatedMediaLink,
          medalCounts: { ...counts, total: counts.gold + counts.silver + counts.bronze },
          championshipHistory: history,
        };
      });

    const enrichedChampionships = championships.map((c) => ({
      ...c,
      participatingResults: resultsByChampionship.get(String(c._id)) || [],
    }));

    const stats = computeStatsFromRecords(championships, medals);

    res.json({
      stats,
      medalStatsConfig,
      athleteProfiles,
      championships: enrichedChampionships,
      awards,
      certificates,
      affiliations,
      sportsBodies,
      partnersSummary,
      albums,
    });
  }),
);

export default router;
