import { createBucketClient } from '@cosmicjs/sdk';
// cosmic.ts: connection to Cosmic API, creates bucket client for other files to use
export const cosmic = createBucketClient({
  bucketSlug: process.env.COSMIC_BUCKET_SLUG as string,
  readKey: process.env.COSMIC_READ_KEY as string,
  writeKey: process.env.COSMIC_WRITE_KEY as string,
});
// 