import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { seedAssociationData } from './seedData.js';

async function main() {
  await connectDB(env.mongodbUri);
  const res = await seedAssociationData();
  console.log('Seed completed:', res);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
