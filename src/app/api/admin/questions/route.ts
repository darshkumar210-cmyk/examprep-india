import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import {
  createCustomQuestion,
  createCustomQuestions,
  deleteCustomQuestion,
  getUnifiedQuestions,
  type CustomQuestionInput,
} from "@/lib/mock-engine";
import { getExamBySlug } from "@/lib/queries";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") || "1") || 1;
  const search = searchParams.get("q") || undefined;
  const examSlug = searchParams.get("exam") || undefined;
  return NextResponse.json(await getUnifiedQuestions({ examSlug, search, page, pageSize: 20 }));
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const source = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (inQuotes) {
      if (ch === '"') {
        if (source[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => cell.trim().length > 0));
}

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Support CSV import via `csv: "..."`
  if (typeof body.csv === "string" && body.csv.trim().length > 0) {
    const rows = parseCsv(body.csv);
    if (rows.length < 2) {
      return NextResponse.json(
        { error: "CSV needs a header row and at least one question row." },
        { status: 400 },
      );
    }
    const header = rows[0].map((cell) => cell.trim().toLowerCase());
    const col = (name: string) => header.indexOf(name);
    if (col("question") < 0) {
      return NextResponse.json(
        { error: "CSV header must include: question, subject, optiona, optionb, optionc, optiond, correctanswer, explanation." },
        { status: 400 },
      );
    }
    const get = (cells: string[], name: string) => {
      const idx = col(name);
      return idx >= 0 ? (cells[idx] ?? "").trim() : "";
    };
    let created = 0;
    const errors: string[] = [];
    const pending: CustomQuestionInput[] = [];
    for (let r = 1; r < rows.length && r <= 100; r += 1) {
      const cells = rows[r];
      try {
        let options: string[] = [];
        const packed = get(cells, "options");
        if (packed) {
          options = packed.split("|").map((opt) => opt.trim()).filter(Boolean);
        } else {
          options = ["optiona", "optionb", "optionc", "optiond"]
            .map((name) => get(cells, name))
            .filter(Boolean);
        }
        if (options.length < 2) throw new Error("Needs at least 2 options (optionA to optionD or options separated by |).");
        const rawCorrect = get(cells, "correctanswer");
        let correctAnswer = -1;
        if (/^[a-d]$/i.test(rawCorrect)) {
          correctAnswer = rawCorrect.toUpperCase().charCodeAt(0) - 65;
        } else {
          correctAnswer = Number(rawCorrect);
        }
        if (!Number.isInteger(correctAnswer) || correctAnswer < 0 || correctAnswer >= options.length) {
          throw new Error("correctAnswer must be a 0-based index (0-3) or a letter A-D.");
        }
        const examSlug = get(cells, "examslug") || "ssc-cgl";
        if (!getExamBySlug(examSlug)) throw new Error("Invalid exam slug.");
        pending.push({
          examSlug,
          subject: get(cells, "subject") || "General",
          chapter: get(cells, "chapter") || "General",
          topic: get(cells, "topic") || "Core Concept",
          difficulty: get(cells, "difficulty") || "Moderate",
          questionType: "mcq",
          language: get(cells, "language") || "en",
          question: get(cells, "question"),
          options,
          correctAnswer,
          explanation: get(cells, "explanation") || "Editorial solution.",
          marks: Number(get(cells, "marks") || 2),
          negativeMarks: Number(get(cells, "negativemarks") || 0.5),
          source: "Admin CSV import",
          year: get(cells, "year") ? Number(get(cells, "year")) : null,
        });
      } catch (err) {
        errors.push(`Row ${r + 1}: ${err instanceof Error ? err.message : "Invalid row"}`);
      }
    }
    if (pending.length > 0) {
      try {
        created = await createCustomQuestions(pending);
      } catch (err) {
        return NextResponse.json(
          { error: err instanceof Error ? err.message : "Could not import CSV questions." },
          { status: 500 },
        );
      }
    }
    return NextResponse.json({ ok: true, created, errors }, { status: 201 });
  }

  // Support bulk JSON import via `questions: [...]`
  if (Array.isArray(body.questions)) {
    let created = 0;
    const errors: string[] = [];
    const pending: CustomQuestionInput[] = [];
    for (const [idx, raw] of body.questions.slice(0, 100).entries()) {
      try {
        const rec = raw as Record<string, unknown>;
        const options = Array.isArray(rec.options) ? rec.options.map(String) : [];
        if (options.length < 2) throw new Error("Needs at least 2 options.");
        const examSlug = String(rec.examSlug || "ssc-cgl");
        if (!getExamBySlug(examSlug)) throw new Error("Invalid exam slug.");
        pending.push({
          examSlug,
          subject: String(rec.subject || "General"),
          chapter: String(rec.chapter || "General"),
          topic: String(rec.topic || "Core Concept"),
          difficulty: String(rec.difficulty || "Moderate"),
          questionType: String(rec.questionType || "mcq"),
          language: String(rec.language || "en"),
          question: String(rec.question || ""),
          options,
          correctAnswer: Number(rec.correctAnswer ?? 0),
          explanation: String(rec.explanation || "Editorial solution."),
          marks: Number(rec.marks ?? 2),
          negativeMarks: Number(rec.negativeMarks ?? 0.5),
          source: String(rec.source || "Admin Imported Practice Bank"),
          year: rec.year ? Number(rec.year) : null,
        });
      } catch (err) {
        errors.push(`Row ${idx + 1}: ${err instanceof Error ? err.message : "Invalid item"}`);
      }
    }
    if (pending.length > 0) {
      try {
        created = await createCustomQuestions(pending);
      } catch (err) {
        return NextResponse.json(
          { error: err instanceof Error ? err.message : "Could not import questions." },
          { status: 500 },
        );
      }
    }
    return NextResponse.json({ ok: true, created, errors }, { status: 201 });
  }

  const options = Array.isArray(body.options) ? body.options.map(String).filter((s) => s.trim().length > 0) : [];
  if (typeof body.question !== "string" || body.question.trim().length < 5) {
    return NextResponse.json({ error: "Question text must be at least 5 characters." }, { status: 400 });
  }
  if (options.length < 2) {
    return NextResponse.json({ error: "Provide at least 2 answer options." }, { status: 400 });
  }

  try {
    const id = await createCustomQuestion({
      examSlug: String(body.examSlug || ""),
      subject: String(body.subject || ""),
      chapter: typeof body.chapter === "string" ? body.chapter : undefined,
      topic: typeof body.topic === "string" ? body.topic : undefined,
      difficulty: String(body.difficulty || "Moderate"),
      questionType: typeof body.questionType === "string" ? body.questionType : "mcq",
      language: typeof body.language === "string" ? body.language : "en",
      question: body.question,
      options,
      correctAnswer: Number(body.correctAnswer ?? 0),
      explanation: String(body.explanation || "Verified editorial explanation."),
      marks: Number(body.marks ?? 2),
      negativeMarks: Number(body.negativeMarks ?? 0.5),
      source: typeof body.source === "string" ? body.source : undefined,
      year: body.year ? Number(body.year) : null,
    });
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not create question." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const id = (searchParams.get("id") || "").trim();
  if (!id) {
    return NextResponse.json({ error: "Valid question ID required." }, { status: 400 });
  }
  const deleted = await deleteCustomQuestion(id);
  return NextResponse.json({ ok: deleted });
}
