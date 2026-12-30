import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export interface AnnouncementRow {
  id: string;
  title: string;
  body: string;
  link_url: string | null;
  link_label: string | null;
  created_at: string;
}

export async function GET() {
  const sb = getServiceSupabase();
  if (!sb) return NextResponse.json({ announcements: [] as AnnouncementRow[] });
  try {
    const { data, error } = await sb
      .from("announcements")
      .select("id,title,body,link_url,link_label,created_at")
      .eq("active", true)
      .order("created_at", { ascending: false })
      .limit(3);
    if (error) return NextResponse.json({ announcements: [] as AnnouncementRow[] });
    return NextResponse.json(
      { announcements: (data ?? []) as AnnouncementRow[] },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ announcements: [] as AnnouncementRow[] });
  }
}
