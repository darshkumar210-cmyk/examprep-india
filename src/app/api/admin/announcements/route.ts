import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getServiceSupabase } from "@/lib/supabase-server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validLink(url: string): boolean {
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const sb = getServiceSupabase();
  if (!sb) return NextResponse.json({ error: "Supabase service key is not configured." }, { status: 503 });
  const { data, error } = await sb.from("announcements").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load announcements." }, { status: 500 });
  return NextResponse.json({ announcements: data ?? [] });
}

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const sb = getServiceSupabase();
  if (!sb) return NextResponse.json({ error: "Supabase service key is not configured." }, { status: 503 });

  let body: { title?: unknown; body?: unknown; linkUrl?: unknown; linkLabel?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const message = typeof body.body === "string" ? body.body.trim() : "";
  const linkUrl = typeof body.linkUrl === "string" ? body.linkUrl.trim() : "";
  const linkLabel = typeof body.linkLabel === "string" ? body.linkLabel.trim() : "";
  if (title.length < 3 || title.length > 120) {
    return NextResponse.json({ error: "Title must be between 3 and 120 characters." }, { status: 400 });
  }
  if (message.length > 500) {
    return NextResponse.json({ error: "Message must be 500 characters or fewer." }, { status: 400 });
  }
  if (linkUrl && !validLink(linkUrl)) {
    return NextResponse.json({ error: "Link must be an internal path or a full http(s) URL." }, { status: 400 });
  }
  if (linkLabel.length > 40) {
    return NextResponse.json({ error: "Link label must be 40 characters or fewer." }, { status: 400 });
  }

  const { data, error } = await sb
    .from("announcements")
    .insert({
      title,
      body: message || null,
      link_url: linkUrl || null,
      link_label: linkLabel || null,
      active: true,
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: "Could not create announcement." }, { status: 500 });
  return NextResponse.json({ announcement: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const sb = getServiceSupabase();
  if (!sb) return NextResponse.json({ error: "Supabase service key is not configured." }, { status: 503 });
  let body: { id?: unknown; active?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id : "";
  if (!UUID_RE.test(id) || typeof body.active !== "boolean") {
    return NextResponse.json({ error: "Valid announcement ID and active flag required." }, { status: 400 });
  }
  const { error } = await sb.from("announcements").update({ active: body.active }).eq("id", id);
  if (error) return NextResponse.json({ error: "Could not update announcement." }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const sb = getServiceSupabase();
  if (!sb) return NextResponse.json({ error: "Supabase service key is not configured." }, { status: 503 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") || "";
  if (!UUID_RE.test(id)) return NextResponse.json({ error: "Valid announcement ID required." }, { status: 400 });
  const { error } = await sb.from("announcements").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "Could not delete announcement." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
