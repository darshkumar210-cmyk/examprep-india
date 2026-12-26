import { NextResponse, type NextRequest } from "next/server";
import { searchSite } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";
  try {
    const results = searchSite(query);
    return NextResponse.json(results, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Search error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Search is unavailable right now." }, { status: 500 });
  }
}
