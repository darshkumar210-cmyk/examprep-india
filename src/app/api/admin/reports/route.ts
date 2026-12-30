import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { updateReportStatus } from "@/lib/mock-engine";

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
  const id = Number(body.id);
  const status = String(body.status);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid report ID required." }, { status: 400 });
  }
  if (status !== "open" && status !== "reviewed" && status !== "resolved") {
    return NextResponse.json({ error: "Invalid report status." }, { status: 400 });
  }
  const ok = updateReportStatus(id, status);
  return NextResponse.json({ ok });
}
