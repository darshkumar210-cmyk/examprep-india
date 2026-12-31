export interface VerifiedFact {
  label: string;
  value: string;
}

export interface VerifiedPatternStage {
  stage: string;
  mode: string;
  details: string[];
}

export interface VerifiedSource {
  label: string;
  url: string;
  note?: string;
}

export interface VerifiedUpdate {
  date: string;
  text: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface VerifiedExam {
  slug: string;
  name: string;
  shortName: string;
  category: string;
  conductingBody: string;
  officialSite: string;
  description: string;
  status: string;
  lastChecked: string;
  quickFacts: VerifiedFact[];
  latestUpdates: VerifiedUpdate[];
  eligibility: VerifiedFact[];
  pattern: VerifiedPatternStage[];
  patternNote?: string;
  syllabus: VerifiedFact[];
  preparationLinks: Array<{ label: string; href: string; note: string }>;
  sources: VerifiedSource[];
  faqs: Array<{ q: string; a: string }>;
}

const LAST_CHECKED = "2026-12-30";

export const bpscExam: VerifiedExam = {
  slug: "bpsc",
  name: "BPSC Combined Competitive Examination (CCE)",
  shortName: "BPSC CCE",
  category: "Bihar PSC",
  conductingBody: "Bihar Public Service Commission (BPSC), Patna",
  officialSite: "https://bpsc.bihar.gov.in/",
  description:
    "Official-source guide for BPSC combined competitive recruitment. Check the 72nd CCE exam date, vacancy count, selection stages, eligibility and official BPSC links.",
  status: "72nd CCE Preliminary exam: 17 January 2027",
  lastChecked: LAST_CHECKED,
  quickFacts: [
    { label: "Latest cycle", value: "Integrated 72nd Combined Competitive Examination (CCE)" },
    { label: "Vacancies", value: "1,189 (BPSC Exam Calendar)" },
    {
      label: "Preliminary exam date",
      value: "17 January 2027 (BPSC Exam Calendar; notice dated 22 December 2026)",
    },
    { label: "Selection stages", value: "Preliminary, Mains and Interview" },
  ],
  latestUpdates: [
    {
      date: "22 December 2026",
      text: "BPSC published an important notice for the Integrated 72nd Pre-CCE Exam. The Exam Calendar lists the Preliminary exam on 17 January 2027.",
      sourceLabel: "BPSC notice (22 Dec 2026)",
      sourceUrl:
        "https://bpsc.bihar.gov.in/wp-content/uploads/BPSC_content/Notices/Important-Notice-Integrated-72nd-Pre-CCE-Exam_BPSC-20261222-3umnvi.pdf",
    },
    {
      date: "5 May 2026",
      text: "Advertisement released for the Integrated 72nd CCE Preliminary examination.",
      sourceLabel: "BPSC advertisement (5 May 2026)",
      sourceUrl:
        "https://bpsc.bihar.gov.in/wp-content/uploads/BPSC_content/Notices/Advertisement-Integrated-72th-CCE-PT_BPSC-20260505-p1euvo.pdf",
    },
    {
      date: "22 December 2026",
      text: "Exam Calendar shows 1,189 vacancies for Integrated 72nd CCE and a two-phase process: written examination and interview.",
      sourceLabel: "BPSC Exam Calendar",
      sourceUrl: "https://bpsc.bihar.gov.in/exam-calendar/",
    },
  ],
  eligibility: [
    {
      label: "Educational qualification",
      value:
        "A Bachelor's degree from a recognised university is generally required (BPSC FAQ). Check the official advertisement for post-wise requirements.",
    },
    {
      label: "Age limit",
      value:
        "Age limits depend on the post and may vary from 21 years to 37 years for the general category (BPSC FAQ). Relaxations are allowed for reserved categories as per rules.",
    },
    { label: "Nationality", value: "The candidate must be a citizen of India (BPSC FAQ)." },
    {
      label: "Application mode",
      value: "Online only through the BPSC online application portal. Applications by post or courier are not accepted (BPSC FAQ).",
    },
  ],
  pattern: [
    {
      stage: "Preliminary exam",
      mode: "Objective type",
      details: [
        "Objective type questions (BPSC FAQ).",
        "There is negative marking for incorrect answers. Generally, 0.25 marks are deducted for every wrong answer (BPSC FAQ).",
      ],
    },
    {
      stage: "Mains exam",
      mode: "Descriptive type papers",
      details: [
        "Descriptive type papers (BPSC FAQ).",
        "Specific papers and their content depend on the particular recruitment (BPSC FAQ).",
      ],
    },
    {
      stage: "Interview",
      mode: "Oral",
      details: ["Candidates who qualify the written exams are called for the interview (BPSC FAQ)."],
    },
  ],
  patternNote:
    "BPSC FAQ gives the general stages and negative marking rule. The detailed scheme, marks and syllabus for the 72nd CCE are in the official advertisement and syllabus published on bpsc.bihar.gov.in.",
  syllabus: [
    {
      label: "General syllabus",
      value:
        "BPSC FAQ lists General Studies, General Knowledge, Indian Polity, Economy, History, Geography and Bihar-specific topics. Mains may include subjects related to the post.",
    },
    {
      label: "Official syllabus",
      value:
        "The syllabus for the Combined Competitive Exam (Preliminary and Mains) is available on the BPSC Syllabus page.",
    },
    {
      label: "Previous year question booklets",
      value: "Official BPSC question booklets are available on the BPSC Question Booklets page.",
    },
  ],
  preparationLinks: [
    {
      label: "Free practice questions",
      href: "/practice",
      note: "Editorial practice sets on Exam Prep India. These are not official BPSC question papers.",
    },
    {
      label: "Daily practice set",
      href: "/daily-practice",
      note: "Ten mixed questions each day with instant answers and explanations.",
    },
    {
      label: "Study notes and guides",
      href: "/blog",
      note: "Free preparation articles and exam guidance.",
    },
  ],
  sources: [
    { label: "BPSC official website", url: "https://bpsc.bihar.gov.in/" },
    { label: "BPSC Exam Calendar", url: "https://bpsc.bihar.gov.in/exam-calendar/" },
    {
      label: "Important Notice – Integrated 72nd Pre-CCE Exam (22 Dec 2026)",
      url: "https://bpsc.bihar.gov.in/wp-content/uploads/BPSC_content/Notices/Important-Notice-Integrated-72nd-Pre-CCE-Exam_BPSC-20261222-3umnvi.pdf",
    },
    {
      label: "Advertisement – Integrated 72nd CCE Preliminary (5 May 2026)",
      url: "https://bpsc.bihar.gov.in/wp-content/uploads/BPSC_content/Notices/Advertisement-Integrated-72th-CCE-PT_BPSC-20260505-p1euvo.pdf",
    },
    { label: "BPSC FAQs", url: "https://bpsc.bihar.gov.in/faqs/" },
    { label: "BPSC Syllabus", url: "https://bpsc.bihar.gov.in/syllabus/" },
    { label: "BPSC Question Booklets", url: "https://bpsc.bihar.gov.in/question-booklets/" },
    {
      label: "BPSC Online Application Portal",
      url: "https://bpsconline.bihar.gov.in/candidate/login",
    },
  ],
  faqs: [
    {
      q: "When is the BPSC 72nd CCE Preliminary exam?",
      a: "The BPSC Exam Calendar lists the Integrated 72nd CCE Preliminary exam on 17 January 2027. A BPSC notice dated 22 December 2026 also relates to this exam. Check the official notice and admit card for the final schedule.",
    },
    {
      q: "How many vacancies are notified in BPSC 72nd CCE?",
      a: "The BPSC Exam Calendar shows 1,189 vacancies for Integrated 72nd CCE. The official advertisement and corrigenda are the final source for the post-wise vacancy count.",
    },
    {
      q: "What is the BPSC CCE selection process?",
      a: "The BPSC FAQ states that selection generally includes a Preliminary exam (objective), a Mains exam (descriptive) and an Interview.",
    },
    {
      q: "Is there negative marking in the BPSC Preliminary exam?",
      a: "Yes. BPSC FAQ says there is negative marking for incorrect answers and generally 0.25 marks are deducted for every wrong answer.",
    },
    {
      q: "Who is eligible for BPSC CCE?",
      a: "BPSC FAQ says a Bachelor's degree from a recognised university is generally required and age limits may vary from 21 to 37 years for the general category, with relaxations for reserved categories. Check the official advertisement for post-wise rules.",
    },
    {
      q: "Is Exam Prep India an official BPSC website?",
      a: "No. Exam Prep India is an independent study platform. Always verify dates, vacancies, eligibility and rules on bpsc.bihar.gov.in.",
    },
  ],
};

export const biharPoliceExam: VerifiedExam = {
  slug: "bihar-police",
  name: "Bihar Police Constable (CSBC)",
  shortName: "Bihar Police Constable",
  category: "Bihar Police",
  conductingBody: "Central Selection Board of Constable (CSBC), Bihar",
  officialSite: "https://csbc.bihar.gov.in/",
  description:
    "Official-source guide for Bihar Police constable recruitment by CSBC. Check the latest advertisement status, eligibility, written exam pattern, PET standards and official links.",
  status: "Advt. 01/2025 final result published; next constable advertisement awaited",
  lastChecked: LAST_CHECKED,
  quickFacts: [
    {
      label: "Latest constable advertisement",
      value:
        "Advt. No. 01/2025: 19,838 Constable posts in Bihar Police and Bihar Special Armed Police",
    },
    {
      label: "Latest constable result",
      value: "Final selection list for Advt. No. 01/2025 published on 27 May 2026",
    },
    {
      label: "2026 advertisements",
      value:
        "Advt. 01/2026: Special Branch Constable (Close Cadre), 83 posts. Advt. 02/2026: Constable (Operator).",
    },
    {
      label: "Selection process",
      value: "Written exam, PET, document verification and medical examination",
    },
  ],
  latestUpdates: [
    {
      date: "27 May 2026",
      text: "CSBC published the final selection list of Constable candidates for Advt. No. 01/2025 (Bihar Police and Bihar Special Armed Police).",
      sourceLabel: "CSBC final result (27 May 2026)",
      sourceUrl: "https://csbc.bihar.gov.in/Advt/Results-01-2025-Final-27-05-2026.pdf",
    },
    {
      date: "9 October 2026",
      text: "CSBC published the final selection list for Constable (General Duty Close Cadre) in the Special Branch of Bihar Police under Advt. No. 01/2026.",
      sourceLabel: "CSBC final result (9 Oct 2026)",
      sourceUrl: "https://csbc.bihar.gov.in/Advt/Results-01-2026-Final-09-10-2026.pdf",
    },
    {
      date: "18 August 2026",
      text: "CSBC published written examination results for Constable (Operator) under Advt. No. 02/2026 and shortlisted candidates for the Physical Efficiency Test.",
      sourceLabel: "CSBC official website – notices",
      sourceUrl: "https://csbc.bihar.gov.in/",
    },
  ],
  eligibility: [
    {
      label: "Educational qualification",
      value:
        "Intermediate (10+2) pass, or Matriculation with a Maulvi certificate from the Bihar State Madarsa Board, or Shastri (with English) / Acharya (without English) certificate from the Bihar State Sanskrit Board, or an equivalent qualification recognised by the State Government (Advt. 01/2025).",
    },
    {
      label: "Age limit",
      value:
        "As on the cut-off date 1 August 2025 for Advt. 01/2025: 18 to 25 years for UR; BC/EBC males up to 27 years; BC/EBC females up to 28 years; SC/ST males, females and transgender candidates up to 30 years. Minimum age is 18 years. Other relaxations apply as per the advertisement.",
    },
    {
      label: "Physical standards",
      value:
        "Male height: 165 cm (UR/BC), 160 cm (EBC/SC/ST). Male chest: 81 cm without expansion and 86 cm with expansion (UR/BC/EBC); 79 cm and 84 cm (SC/ST). Female height: 155 cm and minimum weight 48 kg for all categories. Height, chest and weight do not carry marks but the standards are compulsory.",
    },
    { label: "Nationality", value: "The candidate must be an Indian citizen (Advt. 01/2025)." },
  ],
  pattern: [
    {
      stage: "Written examination",
      mode: "OMR-based objective paper: 100 questions, 100 marks, 2 hours",
      details: [
        "Each correct answer gives 1 mark. The paper is at Class 10 (Matric) or equivalent level (Advt. 01/2025).",
        "Subjects: Hindi, English, Mathematics, Social Science (History, Geography, Civics, Economics), Science (Physics, Chemistry, Zoology, Botany), General Knowledge and Current Affairs.",
        "Candidates must score at least 30% in the written exam to qualify for the PET.",
        "The written exam is only a qualifying stage. The final merit list is based on PET marks (Advt. 01/2025).",
      ],
    },
    {
      stage: "Physical Efficiency Test (PET)",
      mode: "100 marks: run, shot put and high jump",
      details: [
        "Run (50 marks): male 1 mile (1.6 km) in 6 minutes or less; female 1 km in 5 minutes or less.",
        "Shot put (25 marks): male 16-pound ball, minimum 16 feet; female 12-pound ball, minimum 12 feet.",
        "High jump (25 marks): male minimum 4 feet; female minimum 3 feet.",
        "Candidates must pass each event. A candidate who fails any event is not included in the final merit list.",
      ],
    },
    {
      stage: "Document verification and medical examination",
      mode: "Qualifying",
      details: [
        "CSBC verifies documents after the PET. Selected candidates must pass the medical examination before appointment (Advt. 01/2025).",
      ],
    },
  ],
  patternNote:
    "This pattern and these standards are from Advt. No. 01/2025. That recruitment is complete. CSBC can set different rules and standards in the next advertisement, so read the new official advertisement carefully.",
  syllabus: [
    {
      label: "Written exam subjects",
      value:
        "Hindi, English, Mathematics, Social Science (History, Geography, Civics, Economics), Science (Physics, Chemistry, Zoology, Botany), General Knowledge and Current Affairs (Advt. 01/2025).",
    },
    {
      label: "Standard",
      value:
        "The written examination is at the level of Class 10 (Matric) of the Bihar School Examination Board or equivalent (Advt. 01/2025).",
    },
    {
      label: "Official syllabus",
      value: "CSBC publishes the detailed syllabus on its official Syllabus page.",
    },
  ],
  preparationLinks: [
    {
      label: "Free practice questions",
      href: "/practice",
      note: "Editorial practice sets on Exam Prep India. These are not official CSBC question papers.",
    },
    {
      label: "Daily practice set",
      href: "/daily-practice",
      note: "Ten mixed questions each day with instant answers and explanations.",
    },
    {
      label: "Subject quizzes",
      href: "/quizzes",
      note: "Short quizzes to check your basics in maths, reasoning, language and general awareness.",
    },
  ],
  sources: [
    {
      label: "CSBC official website – notices",
      url: "https://csbc.bihar.gov.in/",
    },
    {
      label: "Advt. No. 01/2025 – Constables in Bihar Police and Bihar Special Armed Police",
      url: "https://csbc.bihar.gov.in/Advt/Advt-01-2025-Constables.pdf",
    },
    {
      label: "CSBC final result – Advt. 01/2025 (27 May 2026)",
      url: "https://csbc.bihar.gov.in/Advt/Results-01-2025-Final-27-05-2026.pdf",
    },
    {
      label: "Advt. No. 01/2026 – Special Branch Constable (Close Cadre)",
      url: "https://csbc.bihar.gov.in/Advt/Advt-01-2026-Special%20Branch%20Constable.pdf",
    },
    {
      label: "Advt. No. 02/2026 – Constable (Operator)",
      url: "https://csbc.bihar.gov.in/Advt/Advt-02-2026-Constable%28Operator%29.pdf",
    },
    {
      label: "CSBC final result – Advt. 01/2026 (9 October 2026)",
      url: "https://csbc.bihar.gov.in/Advt/Results-01-2026-Final-09-10-2026.pdf",
    },
    { label: "CSBC Syllabus page", url: "https://csbc.bihar.gov.in/Syllabus.htm" },
  ],
  faqs: [
    {
      q: "Is Bihar Police constable recruitment open now?",
      a: "No. The Advt. 01/2025 constable recruitment is complete, and CSBC published the final selection list on 27 May 2026. CSBC has not yet published the next general constable advertisement. The 2026 advertisements are for Special Branch Constable (Close Cadre) and Constable (Operator), which are separate posts. Check csbc.bihar.gov.in for new notices.",
    },
    {
      q: "What is the educational qualification for Bihar Police constable?",
      a: "Intermediate (10+2) pass from a recognised board, or Matriculation with a Maulvi certificate from the Bihar State Madarsa Board, or Shastri (with English) / Acharya (without English) certificate from the Bihar State Sanskrit Board, or an equivalent qualification recognised by the State Government (Advt. 01/2025).",
    },
    {
      q: "What is the Bihar Police constable written exam pattern?",
      a: "Advt. 01/2025 specified 100 objective questions for 100 marks in 2 hours. Each correct answer gives 1 mark. The paper covers Hindi, English, Mathematics, Social Science, Science, General Knowledge and Current Affairs at Class 10 level. A score of at least 30% is needed to qualify for the PET.",
    },
    {
      q: "What are the PET events for Bihar Police constable?",
      a: "The PET carries 100 marks and has three events: a run (1.6 km for males in 6 minutes or less; 1 km for females in 5 minutes or less), shot put (16 feet for males with a 16-pound ball; 12 feet for females with a 12-pound ball) and high jump (minimum 4 feet for males; 3 feet for females). Candidates must pass each event.",
    },
    {
      q: "What is the age limit for Bihar Police constable?",
      a: "For Advt. 01/2025, the age limit as on 1 August 2025 was 18 to 25 years for UR, up to 27 years for BC/EBC males, up to 28 years for BC/EBC females and up to 30 years for SC/ST candidates (males, females and transgender candidates). The minimum age was 18 years. Relaxations apply as per the advertisement.",
    },
    {
      q: "Is the final merit list based on the written exam?",
      a: "No. Under Advt. 01/2025, the written exam was only a qualifying stage. The final merit list was prepared from the total marks in the PET events.",
    },
  ],
};

export const verifiedExamData: VerifiedExam[] = [bpscExam, biharPoliceExam];

export function getVerifiedExam(slug: string): VerifiedExam | undefined {
  return verifiedExamData.find((exam) => exam.slug === slug);
}
