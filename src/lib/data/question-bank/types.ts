import type { DifficultyLevel } from "@/lib/types";

export interface BankQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  difficulty: DifficultyLevel;
}

export const q = (
  question: string,
  options: string[],
  correct: number,
  explanation: string,
  difficulty: DifficultyLevel = "Moderate",
): BankQuestion => ({ question, options, correct, explanation, difficulty });
