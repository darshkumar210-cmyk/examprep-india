import type { ExamPatternStage, SyllabusSection } from "@/lib/types";
import {
  BANK_COMPUTER,
  BANK_ENGLISH_MAINS,
  BANK_ENGLISH_PRE,
  BANK_GA_MAINS,
  BANK_GA_PRE,
  BANK_QUANT_MAINS,
  BANK_QUANT_PRE,
  BANK_REASONING_MAINS,
  BANK_REASONING_PRE,
  sec,
} from "./helpers";

export const bankPoSubjects = () => [
  { name: "English", slug: "english", bank: "english" },
  { name: "Quantitative Aptitude", slug: "quant", bank: "quant" },
  { name: "Reasoning", slug: "reasoning", bank: "reasoning" },
  { name: "General Awareness", slug: "general-awareness", bank: "gk" },
  { name: "Computer Aptitude", slug: "computer-aptitude", bank: "computer" },
];

export const bankClerkSubjects = () => [
  { name: "English", slug: "english", bank: "english" },
  { name: "Quantitative Aptitude", slug: "quant", bank: "quant" },
  { name: "Reasoning", slug: "reasoning", bank: "reasoning" },
  { name: "General Awareness", slug: "general-awareness", bank: "gk" },
];

export const bankPoPattern = (name: string): ExamPatternStage[] => [
  {
    paper: `${name} Prelims`,
    mode: "Computer-based objective test",
    duration: "60 minutes",
    questions: 100,
    marks: 100,
    sections: [
      "English Language (30 Q, 30 marks)",
      "Quantitative Aptitude (35 Q, 35 marks)",
      "Reasoning Ability (35 Q, 35 marks)",
    ],
  },
  {
    paper: `${name} Mains – Objective`,
    mode: "Computer-based objective test",
    duration: "180 minutes",
    questions: 155,
    marks: 200,
    sections: [
      "Reasoning and Computer Aptitude",
      "Data Analysis and Interpretation",
      "General, Economy and Banking Awareness",
      "English Language",
    ],
  },
  {
    paper: `${name} Mains – Descriptive`,
    mode: "Typed descriptive test",
    duration: "30 minutes",
    questions: 2,
    marks: 50,
    sections: ["Letter writing (25 marks)", "Essay writing (25 marks)"],
  },
];

export const bankClerkPattern = (name: string): ExamPatternStage[] => [
  {
    paper: `${name} Prelims`,
    mode: "Computer-based objective test",
    duration: "60 minutes",
    questions: 100,
    marks: 100,
    sections: [
      "English Language (30 Q, 30 marks)",
      "Quantitative Aptitude (35 Q, 35 marks)",
      "Reasoning Ability (35 Q, 35 marks)",
    ],
  },
  {
    paper: `${name} Mains`,
    mode: "Computer-based objective test",
    duration: "160 minutes",
    questions: 190,
    marks: 200,
    sections: [
      "General and Financial Awareness",
      "General English",
      "Reasoning and Computer Aptitude",
      "Quantitative Aptitude",
    ],
  },
];

export const bankPoSyllabus = (name: string): SyllabusSection[] => [
  sec(`${name} Prelims`, "English", BANK_ENGLISH_PRE),
  sec(`${name} Prelims`, "Quantitative Aptitude", BANK_QUANT_PRE),
  sec(`${name} Prelims`, "Reasoning", BANK_REASONING_PRE),
  sec(`${name} Prelims`, "Computer Aptitude", [
    "Computer fundamentals",
    "Operating systems",
    "Basic networking",
    "Keyboard shortcuts and MS Office",
  ]),
  sec(`${name} Mains`, "English", BANK_ENGLISH_MAINS),
  sec(`${name} Mains`, "Quantitative Aptitude", BANK_QUANT_MAINS),
  sec(`${name} Mains`, "Reasoning", BANK_REASONING_MAINS),
  sec(`${name} Mains`, "General Awareness", BANK_GA_MAINS),
  sec(`${name} Mains`, "Computer Aptitude", BANK_COMPUTER),
];

export const bankClerkSyllabus = (name: string): SyllabusSection[] => [
  sec(`${name} Prelims`, "English", BANK_ENGLISH_PRE),
  sec(`${name} Prelims`, "Quantitative Aptitude", BANK_QUANT_PRE),
  sec(`${name} Prelims`, "Reasoning", BANK_REASONING_PRE),
  sec(`${name} Mains`, "English", BANK_ENGLISH_MAINS),
  sec(`${name} Mains`, "Quantitative Aptitude", BANK_QUANT_MAINS),
  sec(`${name} Mains`, "Reasoning", BANK_REASONING_MAINS),
  sec(`${name} Mains`, "General Awareness", [
    BANK_GA_MAINS[0],
    BANK_GA_MAINS[1],
    BANK_GA_MAINS[3],
    BANK_GA_MAINS[4],
    BANK_GA_MAINS[5],
    BANK_GA_MAINS[6],
  ]),
  sec(`${name} Mains`, "Computer Aptitude", [
    "Computer fundamentals",
    "MS Office and shortcuts",
    "Networking basics",
    "Cyber security basics",
  ]),
];
