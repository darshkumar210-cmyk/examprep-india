import type { BankQuestion } from "./types";
import { quantBank, reasoningBank } from "./aptitude";
import { englishBank, gkBank } from "./language-gk";
import { mathsBank, physicsBank } from "./maths-physics";
import { biologyBank, chemistryBank, computerBank } from "./chemistry-biology-computer";
import { economicsBank, managementBank } from "./economics-management";
import { historyBank, lawBank } from "./law-history";
import { geographyBank, polityBank, scienceBank } from "./geography-polity-science";

export const questionBanks: Record<string, BankQuestion[]> = {
  quant: quantBank,
  reasoning: reasoningBank,
  english: englishBank,
  gk: gkBank,
  maths: mathsBank,
  physics: physicsBank,
  chemistry: chemistryBank,
  biology: biologyBank,
  computer: computerBank,
  economics: economicsBank,
  management: managementBank,
  law: lawBank,
  history: historyBank,
  geography: geographyBank,
  polity: polityBank,
  science: scienceBank,
};

export function hashSeed(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Pick `count` questions from a bank, rotating the start by a stable seed. */
export function pickQuestions(bankKey: string, seed: string, count: number): BankQuestion[] {
  const bank = questionBanks[bankKey];
  if (!bank || bank.length === 0) return [];
  const start = hashSeed(seed) % bank.length;
  const picked: BankQuestion[] = [];
  for (let i = 0; i < bank.length && picked.length < count; i += 1) {
    picked.push(bank[(start + i) % bank.length]);
  }
  if (picked.length < count) {
    for (let i = 0; picked.length < count; i += 1) {
      picked.push(bank[i % bank.length]);
    }
  }
  return picked;
}

export type { BankQuestion };
