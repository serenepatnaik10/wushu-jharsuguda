import { Router } from 'express';
import { asyncHandler } from '../../shared/errors.js';
import { AboutConfig, TrainingHubConfig } from '../../models/ContentSingletons.js';
import { Athlete, Coach, Dojo, Member, TrainingSession } from '../../models/ContentCollections.js';
import { resolvePublicContext } from './publicContext.js';
import { computeAthletePublicSummary } from '../../shared/ageCategory.js';

const router = Router();

router.get(
  '/about',
  asyncHandler(async (req, res) => {
    const { assoc, ageRules } = await resolvePublicContext(req);
    const associationId = assoc._id;

    const [about, members, coaches, athletes] = await Promise.all([
      AboutConfig.findOne({ associationId }).lean(),
      Member.find({ associationId, isVisible: true }).sort({ displayOrder: 1 }).lean(),
      Coach.find({ associationId, isVisible: true }).sort({ displayOrder: 1 }).lean(),
      // Strictly project only non-sensitive fields; compute category & enforce minor photo consent.
      Athlete.find({ associationId, isVisible: true }).select('fullName dateOfBirth centreName primaryDiscipline athletePhoto athletePhotoAlt publishConsent isDemo').sort({ fullName: 1 }).lean(),
    ]);

    const safeAthletes = athletes.map((a) => computeAthletePublicSummary(a, ageRules));
    const athleteCategories = (about?.athleteCategoryLabels || []).map((label) => ({ value: label, label }));

    res.json({
      about,
      athleteCategories,
      members,
      coaches,
      athletes: safeAthletes,
      ageReferenceYear: ageRules.refYear,
    });
  }),
);

router.get(
  '/dojos',
  asyncHandler(async (req, res) => {
    const { assoc } = await resolvePublicContext(req);
    const associationId = assoc._id;

    const [dojos, sessions, trainingHub, athletesCount] = await Promise.all([
      Dojo.find({ associationId, isVisible: true, publicationStatus: 'Published' }).sort({ centreTag: 1 }).lean(),
      TrainingSession.find({ associationId, isVisible: true }).sort({ sessionDate: 1 }).lean(),
      TrainingHubConfig.findOne({ associationId }).lean(),
      Athlete.countDocuments({ associationId, isVisible: true }),
    ]);

    res.json({
      dojos,
      sessions,
      trainingHub,
      computedSummary: {
        centresCount: dojos.length,
        registeredTraineesCount: athletesCount,
        upcomingSessionsCount: sessions.filter((s) => s.status === 'Upcoming').length,
        completedSessionsCount: sessions.filter((s) => s.status === 'Completed').length,
      },
    });
  }),
);

export default router;
