import { ImageResponse } from "next/og";

export const revalidate = 86400;
export const runtime = "nodejs";

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "linear-gradient(135deg, #eff6ff 0%, #ffffff 55%, #dbeafe 100%)",
          color: "#0f172a",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "18px",
              background: "#2563eb",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "34px",
              fontWeight: 800,
            }}
          >
            E
          </div>
          <div style={{ fontSize: "34px", fontWeight: 700, letterSpacing: "-0.02em" }}>Exam Prep India</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: "72px",
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
            }}
          >
            <div>One site. Every exam.</div>
            <div style={{ color: "#2563eb" }}>Free.</div>
          </div>
          <div style={{ fontSize: "28px", color: "#475569", maxWidth: "900px", lineHeight: 1.35 }}>
            Syllabus, PYQs, study plans, books, mock tests, cutoffs and quizzes for 18 Indian competitive exams.
          </div>
        </div>

        <div style={{ display: "flex", gap: "14px", fontSize: "22px", color: "#334155" }}>
          <span style={{ background: "#ffffff", border: "1px solid #bfdbfe", borderRadius: "999px", padding: "10px 22px" }}>
            18 Exams
          </span>
          <span style={{ background: "#ffffff", border: "1px solid #bfdbfe", borderRadius: "999px", padding: "10px 22px" }}>
            2027 Preparation
          </span>
          <span style={{ background: "#2563eb", color: "#ffffff", borderRadius: "999px", padding: "10px 22px" }}>
            examprepindia.in
          </span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
