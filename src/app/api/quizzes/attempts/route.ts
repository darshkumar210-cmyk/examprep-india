import { NextResponse } from "next/server";
import { getQuizById, getQuizQuestions } from "@/lib/queries";

/** Scores a quiz and returns the correct answers. No account or database write is needed. */
export async function POST(request: Request) {
  let body: { quizId?: unknown; answers?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const quizId = typeof body.quizId === "number" ? body.quizId : Number.NaN;
  if (!Number.isInteger(quizId) || quizId <= 0) {
    return NextResponse.json({ error: "Invalid quiz." }, { status: 400 });
  }
  const quiz = getQuizById(quizId);
  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }

  const questions = getQuizQuestions(quizId);
  const answers = Array.isArray(body.answers) ? body.answers : null;
  if (!answers || answers.length !== questions.length) {
    return NextResponse.json({ error: "Answer every question before submitting." }, { status: 400 });
  }
  for (let i = 0; i < questions.length; i += 1) {
    const answer = answers[i];
    if (
      typeof answer !== "number" ||
      !Number.isInteger(answer) ||
      answer < 0 ||
      answer >= questions[i].options.length
    ) {
      return NextResponse.json({ error: "Some answers are invalid. Please review and submit again." }, { status: 400 });
    }
  }

  const score = questions.reduce((total, question, index) => {
    return total + (answers[index] === question.correct_answer ? 1 : 0);
  }, 0);
  const results = questions.map((question, index) => ({
    questionId: question.id,
    selected: answers[index] as number,
    correctAnswer: question.correct_answer,
    isCorrect: answers[index] === question.correct_answer,
    explanation: question.explanation,
  }));

  return NextResponse.json(
    {
      success: true,
      attempt: {
        id: 0,
        quizId,
        quizTitle: quiz.title,
        score,
        total: questions.length,
        results,
      },
    },
    { status: 200 },
  );
}
