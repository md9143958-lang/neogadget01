import { supabase } from "@/integrations/supabase/client";

export const MEDIA_BUCKET = "media";

export async function uploadMediaFile(file: File, folder = "uploads") {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
  const safeFolder = folder.replace(/[^a-z0-9/_-]/gi, "").replace(/^\/+|\/+$/g, "") || "uploads";
  const path = `${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  });
  if (error) throw error;
  // Insert record (best-effort)
  const { data: signed } = await supabase.storage.from(MEDIA_BUCKET).createSignedUrl(path, 60 * 60 * 24 * 7);
  const url = signed?.signedUrl ?? "";
  const { data: u } = await supabase.auth.getUser();
  await supabase.from("media").insert({
    folder: safeFolder,
    filename: file.name,
    path,
    url,
    mime: file.type,
    size_bytes: file.size,
    uploaded_by: u.user?.id ?? null,
  });
  return { path, url };
}

export async function signMediaUrl(path: string, expiresIn = 60 * 60) {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  const { data } = await supabase.storage.from(MEDIA_BUCKET).createSignedUrl(path, expiresIn);
  return data?.signedUrl ?? "";
}

export async function deleteMedia(id: string, path: string) {
  await supabase.storage.from(MEDIA_BUCKET).remove([path]);
  await supabase.from("media").delete().eq("id", id);
}
