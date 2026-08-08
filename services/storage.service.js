import crypto from 'crypto';
import { supabase, supabaseBucket } from '../supabase.js';

async function ensureBucket() {
  const { data, error } = await supabase.storage.createBucket(supabaseBucket, {
    public: true,
  });

  if (error && error.status !== 409 && !error.message.toLowerCase().includes('already exists')) {
    throw new Error(`Supabase bucket creation failed: ${error.message}`);
  }

  return data;
}

export async function uploadFile(buffer, filename, contentType) {
  await ensureBucket();

  const filePath = `${Date.now()}-${crypto.randomUUID()}-${filename}`.replace(/[^a-zA-Z0-9._-]/g, '-');
  const { error: uploadError } = await supabase.storage
    .from(supabaseBucket)
    .upload(filePath, buffer, {
      cacheControl: 'public, max-age=31536000',
      upsert: false,
      contentType,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data: publicData, error: publicError } = await supabase.storage
    .from(supabaseBucket)
    .getPublicUrl(filePath);

  if (publicError) {
    throw new Error(publicError.message);
  }

  return publicData.publicUrl;
}
