import prisma from './prisma.js';

/**
 * connectDB — connects to MySQL via Prisma with automatic retry.
 * Retries up to 10 times with 2-second delays so the backend
 * survives a slow MySQL startup without crashing.
 */
async function connectDB(retries = 10, delayMs = 2000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await prisma.$connect();
      console.log('✅ Database connected via Prisma');
      return;
    } catch (error) {
      const isLast = attempt === retries;
      console.error(`Database connection attempt ${attempt}/${retries} failed: ${error.message}`);
      if (isLast) {
        console.error('❌ Could not connect to database after all retries. Exiting.');
        process.exit(1);
      }
      console.log(`Retrying in ${delayMs / 1000}s...`);
      await new Promise(res => setTimeout(res, delayMs));
    }
  }
}

export default connectDB;
