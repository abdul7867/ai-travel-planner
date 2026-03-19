import mongoose from 'mongoose';
import { getJobStatus } from './src/shared/jobs/processors';
import { env } from './src/shared/config/env';
import Bull from 'bull';

const itineraryQueue = new Bull('itinerary-generation', {
  redis: {
    host: env.REDIS_HOST || 'localhost',
    port: env.REDIS_PORT || 6379,
  }
});

async function check() {
  const job = await itineraryQueue.getJob('1');
  if (job) {
    console.log("Job state:", await job.getState());
    console.log("Job returnvalue:", job.returnvalue);
    console.log("Job failedReason:", job.failedReason);
    console.log("Job data:", job.data);
  } else {
    console.log("Job not found");
  }
  process.exit(0);
}

check();
