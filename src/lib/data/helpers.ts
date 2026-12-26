import type { ExamSubject, SyllabusSection } from "@/lib/types";

export const sub = (name: string, slug: string, bank: string): ExamSubject => ({ name, slug, bank });

export const sec = (paper: string, subject: string, topics: string[]): SyllabusSection => ({
  paper,
  subject,
  topics,
});

/* ---------- Shared syllabus building blocks ---------- */

export const REASONING_T1 = [
  "Analogies",
  "Classification (odd one out)",
  "Number, alphabet and figure series",
  "Coding-decoding",
  "Blood relations",
  "Direction sense",
  "Syllogism",
  "Venn diagrams",
  "Mathematical operations",
  "Missing numbers",
  "Mirror images and paper folding",
  "Embedded figures",
];

export const QUANT_T1 = [
  "Number system",
  "Percentage",
  "Ratio and proportion",
  "Average",
  "Profit, loss and discount",
  "Simple and compound interest",
  "Time, speed and distance",
  "Time and work",
  "Mixture and alligation",
  "Algebra",
  "Geometry and mensuration",
  "Trigonometry",
  "Data interpretation",
];

export const QUANT_T2 = [
  "Advanced arithmetic",
  "Algebra",
  "Geometry",
  "Mensuration",
  "Trigonometry",
  "Coordinate geometry",
  "Statistics and probability",
  "Data interpretation",
];

export const ENGLISH_T1 = [
  "Reading comprehension",
  "Cloze test",
  "Error spotting",
  "Sentence correction",
  "Fill in the blanks",
  "Idioms and phrases",
  "One-word substitution",
  "Spelling",
  "Para jumbles",
  "Active and passive voice",
  "Direct and indirect speech",
];

export const ENGLISH_T2 = [
  "Reading comprehension",
  "Cloze test",
  "Error spotting",
  "Sentence improvement",
  "Para jumbles",
  "Idioms and phrases",
  "One-word substitution",
  "Spellings",
];

export const GK_T1 = [
  "Current affairs",
  "History",
  "Geography",
  "Indian polity",
  "Economics",
  "General science",
  "Static general knowledge",
  "Books and authors",
  "Awards and honours",
  "Sports",
  "Important days and schemes",
];

export const GK_T2 = [
  "Current affairs",
  "History and culture",
  "Geography",
  "Polity",
  "Economics",
  "Science",
  "Environment",
  "Static general knowledge",
];

export const COMPUTER_BASICS = [
  "Computer fundamentals",
  "Hardware and software",
  "Operating systems",
  "MS Office",
  "Internet and networking",
  "Cyber security",
  "Shortcut keys",
  "Basic programming concepts",
];

/* ---------- Banking syllabus building blocks ---------- */

export const BANK_ENGLISH_PRE = [
  "Reading comprehension",
  "Cloze test",
  "Spotting errors",
  "Sentence correction",
  "Fillers and connectors",
  "Para jumbles",
  "Vocabulary and usage",
  "Grammar",
];

export const BANK_ENGLISH_MAINS = [
  "Reading comprehension",
  "Cloze test",
  "Error spotting",
  "Sentence improvement",
  "Para jumbles",
  "Connectors and fillers",
  "Idioms and phrases",
  "Descriptive letter and essay",
];

export const BANK_QUANT_PRE = [
  "Simplification and approximation",
  "Number series",
  "Quadratic equations",
  "Percentage, ratio and average",
  "Profit, loss and discount",
  "Simple and compound interest",
  "Time, speed, distance and boats",
  "Time and work, pipes and cisterns",
  "Mixture and alligation",
  "Mensuration",
  "Data interpretation",
  "Probability",
];

export const BANK_QUANT_MAINS = [
  "Advanced data interpretation",
  "Caselets and missing DI",
  "Charts, tables and graphs",
  "Permutation, combination and probability",
  "Quantity comparison",
  "Data sufficiency",
  "Arithmetic word problems",
  "Algebra and series",
];

export const BANK_REASONING_PRE = [
  "Puzzles and seating arrangements",
  "Inequalities",
  "Syllogism",
  "Coding-decoding",
  "Blood relations",
  "Direction sense",
  "Order and ranking",
  "Alphanumeric series",
  "Data sufficiency",
  "Logical reasoning",
];

export const BANK_REASONING_MAINS = [
  "Floor, box and category puzzles",
  "Circular and linear seating",
  "Input-output",
  "Coded inequalities",
  "Syllogism and reverse syllogism",
  "Coding-decoding",
  "Critical reasoning",
  "Data sufficiency",
];

export const BANK_GA_PRE = [
  "Current affairs",
  "Banking and financial awareness",
  "RBI functions and monetary policy",
  "Static general knowledge",
  "Indian economy",
  "Budget and economic survey",
  "Government schemes",
  "Books, awards and sports",
];

export const BANK_GA_MAINS = [
  "RBI and banking history",
  "Money market and capital market",
  "NBFCs, fintech and payment systems",
  "Financial inclusion and schemes",
  "Union budget and economic survey",
  "Current banking and economic news",
  "Static general knowledge",
  "Insurance and financial awareness",
];

export const BANK_COMPUTER = [
  "Computer fundamentals and generations",
  "Hardware, software and operating systems",
  "MS Office and shortcut keys",
  "Networking and internet",
  "Database management systems",
  "Cyber security",
  "Basics of programming and data",
  "Abbreviations and terminology",
];
