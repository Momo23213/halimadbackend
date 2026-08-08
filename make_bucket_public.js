import 'dotenv/config';
import { supabase } from './supabase.js';

async function makeBucketPublic() {
  const bucketName = process.env.SUPABASE_BUCKET || 'app-files';
  console.log(`Updating bucket "${bucketName}" to be public...`);
  const { data, error } = await supabase.storage.updateBucket(bucketName, {
    public: true,
  });

  if (error) {
    console.error('Failed to update bucket:', error.message);
  } else {
    console.log('Bucket updated successfully!', data);
  }
}

makeBucketPublic();
