import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { seedAssociationData, validateDemoSeedEnvironment } from './seedData.js';

async function main() {
  // Refuse insecure demo seeding before touching the database at all.
  try {
    validateDemoSeedEnvironment();
  } catch (err) {
    console.error(`Seed refused: ${err.message}`);
    process.exit(1);
  }

  await connectDB(env.mongodbUri);
  const res = await seedAssociationData();
  console.log('Seed completed:', res);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
