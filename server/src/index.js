import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

const app = createApp();

connectDB(env.mongodbUri)
  .then(() => {
    app.listen(env.port, () => {
      console.log(`JDWA server running on http://localhost:${env.port}`);
    });
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
