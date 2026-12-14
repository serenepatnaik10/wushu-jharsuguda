import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { purgeExpiredAuditLogs } from './services/audit.service.js';

const app = createApp();

// The official website address must be confirmed and configured for
// production; there is deliberately no assumed-domain fallback.
if (env.nodeEnv === 'production' && !env.siteUrl) {
  console.error(
    'SITE_URL is required in production. Set SITE_URL in server/.env to the confirmed official website address (see docs/FACTS_TO_CONFIRM.md).'
  );
  process.exit(1);
}

connectDB(env.mongodbUri)
  .then(() => {
    // Enforce auditRetentionDays per association (startup catch-up + daily),
    // instead of letting audit history grow without bound.
    const runRetentionPurge = () => {
      purgeExpiredAuditLogs()
        .then((deleted) => {
          if (deleted > 0) console.log(`Audit retention purge removed ${deleted} expired entr${deleted === 1 ? 'y' : 'ies'}.`);
        })
        .catch((err) => console.error('Audit retention purge failed:', err.message));
    };
    runRetentionPurge();
    const retentionTimer = setInterval(runRetentionPurge, 24 * 60 * 60 * 1000);
    retentionTimer.unref?.();

    app.listen(env.port, () => {
      console.log(`JDWA server running on http://localhost:${env.port}`);
    });
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
