import { supabaseAdmin, evidenceBucket } from "./supabase";

export async function createSignedEvidenceUrl(objectPath: string, expiresInSeconds = 60) {
  const supabase = supabaseAdmin();
  const bucket = evidenceBucket();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(objectPath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message ?? "Failed to sign evidence url");
  }

  return data.signedUrl;
}

