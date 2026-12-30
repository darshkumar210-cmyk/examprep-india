import { getServiceSupabase } from "./supabase-server";

export interface SeoOverride {
  path: string;
  title: string | null;
  description: string | null;
}

/** Reads an admin-saved SEO override for a path. Returns null when none exists. */
export async function getSeoOverride(path: string): Promise<SeoOverride | null> {
  const sb = getServiceSupabase();
  if (!sb) return null;
  try {
    const { data, error } = await sb
      .from("seo_overrides")
      .select("path,title,description")
      .eq("path", path)
      .maybeSingle();
    if (error || !data) return null;
    return {
      path: String(data.path),
      title: typeof data.title === "string" ? data.title : null,
      description: typeof data.description === "string" ? data.description : null,
    };
  } catch {
    return null;
  }
}
