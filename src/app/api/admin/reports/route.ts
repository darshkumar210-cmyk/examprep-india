import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { updateReportStatus } from "@/lib/mock-engine";
import { getServiceSupabase } from "@/lib/supabase-server";

export async function PATCH(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  let body: { id?: unknown; status?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const rawId = body.id;
  const status = String(body.status);
  if (status !== "open" && status !== "reviewed" && status !== "resolved") {
    return NextResponse.json({ error: "Invalid report status." }, { status: 400 });
  }

  const service = getServiceSupabase();
  if (service && (typeof rawId === "number" || typeof rawId === "string")) {
    const { data, error } = await service
      .from("question_reports")
      .update({ status })
      .eq("id", rawId)
      .select("id")
      .maybeSingle();
    if (!error) {
      return NextResponse.json({ ok: Boolean(data) });
    }
  }

  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid report ID required." }, { status: 400 });
  }
  const ok = updateReportStatus(id, status);
  return NextResponse.json({ ok });
}
