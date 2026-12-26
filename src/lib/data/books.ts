export interface BookSeed {
  subject: string;
  title: string;
  author: string;
  price: number;
  rating: number;
  examSlugs: string[];
}

type Row = [subject: string, title: string, author: string, price: number, rating: number, examSlugs: string[]];

const rows: Row[] = [
  ["Quantitative Aptitude", "Quantitative Aptitude for Competitive Examinations", "R. S. Aggarwal", 450, 4.6, ["ssc-cgl", "ssc-chsl", "ssc-mts", "rbi-grade-b", "ibps-po", "ibps-clerk", "sbi-po", "sbi-clerk", "upsc-cds", "afcat", "cat", "cuet-ug"]],
  ["Reasoning", "A Modern Approach to Verbal & Non-Verbal Reasoning", "R. S. Aggarwal", 520, 4.5, ["ssc-cgl", "ssc-chsl", "ssc-mts", "rbi-grade-b", "ibps-po", "ibps-clerk", "sbi-po", "sbi-clerk", "upsc-cds", "afcat", "cat", "clat", "cuet-ug"]],
  ["English", "Word Power Made Easy", "Norman Lewis", 349, 4.6, ["ssc-cgl", "ssc-chsl", "ssc-mts", "ibps-po", "ibps-clerk", "sbi-po", "sbi-clerk", "upsc-cds", "nda", "afcat", "cat", "clat", "cuet-ug", "upsc-civil-services"]],
  ["English", "Plinth to Paramount", "Neetu Singh", 699, 4.7, ["ssc-cgl", "ssc-chsl", "ssc-mts", "ibps-po", "ibps-clerk", "sbi-po", "sbi-clerk"]],
  ["General Knowledge", "Lucent's General Knowledge", "Dr. Binay Karna et al.", 399, 4.5, ["ssc-cgl", "ssc-chsl", "ssc-mts", "rbi-grade-b", "ibps-po", "ibps-clerk", "sbi-po", "sbi-clerk", "upsc-cds", "nda", "afcat", "cuet-ug"]],
  ["Indian Polity", "Indian Polity", "M. Laxmikanth", 749, 4.8, ["upsc-civil-services", "upsc-cds", "clat", "cuet-ug"]],
  ["Art & Culture", "Indian Art and Culture", "Nitin Singhania", 799, 4.6, ["upsc-civil-services", "clat", "cuet-ug"]],
  ["History", "A Brief History of Modern India (Spectrum)", "Rajiv Ahir", 499, 4.7, ["upsc-civil-services", "upsc-cds", "clat", "cuet-ug"]],
  ["Geography", "Certificate Physical and Human Geography", "G. C. Leong", 565, 4.6, ["upsc-civil-services", "upsc-cds", "nda", "cuet-ug"]],
  ["Economics", "Indian Economy", "Ramesh Singh", 749, 4.6, ["upsc-civil-services", "rbi-grade-b", "clat", "cuet-ug"]],
  ["Economics & Finance", "RBI Grade B Phase 1 & 2 Guide", "Disha Experts", 549, 4.3, ["rbi-grade-b"]],
  ["Banking Awareness", "Banking Awareness", "Arihant Experts", 325, 4.4, ["rbi-grade-b", "ibps-po", "ibps-clerk", "sbi-po", "sbi-clerk"]],
  ["Mathematics", "Mathematics for CDS Entrance Examination", "R. S. Aggarwal", 475, 4.5, ["upsc-cds", "nda"]],
  ["General Knowledge", "Pathfinder CDS Examination", "Arihant Experts", 675, 4.5, ["upsc-cds"]],
  ["Mathematics", "NDA/NA Guide", "Arihant Experts", 650, 4.5, ["nda"]],
  ["General Knowledge", "AFCAT Exam Guide", "Arihant Experts", 525, 4.4, ["afcat"]],
  ["Biology", "NCERT Biology Class 11 & 12 (Set)", "NCERT", 640, 4.8, ["neet-ug"]],
  ["Physics", "Concepts of Physics, Vol. 1 & 2", "H. C. Verma", 860, 4.7, ["neet-ug", "jee-main"]],
  ["Chemistry", "NCERT Chemistry Class 11 & 12 (Set)", "NCERT", 590, 4.8, ["neet-ug", "jee-main"]],
  ["Chemistry", "Physical Chemistry for NEET & JEE", "O. P. Tandon", 650, 4.4, ["neet-ug", "jee-main"]],
  ["Biology", "Objective Biology", "K. N. Bhatia", 725, 4.4, ["neet-ug"]],
  ["Mathematics", "Understanding Mathematics for JEE Main", "D. C. Pandey", 780, 4.5, ["jee-main"]],
  ["Mathematics", "NCERT Mathematics Class 11 & 12 (Set)", "NCERT", 610, 4.7, ["jee-main", "cuet-ug"]],
  ["Quantitative Aptitude", "How to Prepare for Quantitative Aptitude for CAT", "Arun Sharma", 899, 4.6, ["cat"]],
  ["Logical Reasoning", "How to Prepare for Logical Reasoning for CAT", "Arun Sharma", 699, 4.6, ["cat"]],
  ["English", "How to Prepare for VARC for CAT", "Arun Sharma & Meenakshi Upadhyay", 749, 4.5, ["cat"]],
  ["Legal Reasoning", "Legal Reasoning and Legal Aptitude", "A. P. Bhardwaj", 550, 4.4, ["clat"]],
  ["Legal Reasoning", "CLAT Solved Papers & Practice Tests", "Universal's", 625, 4.3, ["clat"]],
  ["General Test", "CUET UG General Test Guide", "Arihant Experts", 450, 4.4, ["cuet-ug"]],
  ["English", "CUET UG English Language Guide", "Arihant Experts", 350, 4.4, ["cuet-ug"]],
  ["Economics", "CUET UG Economics Guide", "Arihant Experts", 425, 4.3, ["cuet-ug"]],
  ["Computer Science", "GATE CSE Previous Year Solved Papers", "GATE Academy", 650, 4.5, ["gate"]],
  ["Computer Science", "Operating System Concepts", "Silberschatz, Galvin & Gagne", 899, 4.7, ["gate"]],
  ["Computer Science", "Data Structures and Algorithms Made Easy", "Narasimha Karumanchi", 699, 4.5, ["gate"]],
  ["Mathematics", "Higher Engineering Mathematics", "B. S. Grewal", 895, 4.6, ["gate"]],
  ["General Studies", "UPSC Civil Services Prelims GS Paper I Solved Papers", "Disha Experts", 550, 4.5, ["upsc-civil-services"]],
  ["CSAT Aptitude", "Master CSAT for Civil Services", "Arihant Experts", 475, 4.4, ["upsc-civil-services"]],
  ["Current Affairs", "Current Affairs Yearbook 2027", "Disha Experts", 275, 4.3, ["ssc-cgl", "ssc-chsl", "ssc-mts", "rbi-grade-b", "ibps-po", "ibps-clerk", "sbi-po", "sbi-clerk", "upsc-cds", "nda", "afcat", "cuet-ug", "clat", "upsc-civil-services"]],
];

export const bookSeeds: BookSeed[] = rows.map(([subject, title, author, price, rating, examSlugs]) => ({
  subject,
  title,
  author,
  price,
  rating,
  examSlugs,
}));

export function amazonSearchUrl(title: string, author: string): string {
  return `https://www.amazon.in/s?k=${encodeURIComponent(`${title} ${author}`)}`;
}
