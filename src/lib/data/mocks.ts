import type { ExamConfig } from "@/lib/types";
import { examData } from "./exams";

export interface MockSeed {
  name: string;
  provider: string;
  price: number;
  numTests: number;
  features: string;
  url: string;
  examSlugs: string[];
}

interface ProviderDef {
  provider: string;
  price: number;
  numTests: number;
  features: string;
  url: string;
}

const DEFAULT_PROVIDERS: ProviderDef[] = [
  {
    provider: "Testbook",
    price: 0,
    numTests: 18,
    features: "Full-length mocks; section-wise tests; previous year papers; performance analysis; All India Rank",
    url: "https://testbook.com/",
  },
  {
    provider: "Oliveboard",
    price: 349,
    numTests: 30,
    features: "Full-length and sectional tests; video solutions; GK supplement; mock analysis",
    url: "https://www.oliveboard.in/",
  },
  {
    provider: "Adda247",
    price: 399,
    numTests: 42,
    features: "Full-length tests; PDF solutions; e-books; doubt support",
    url: "https://www.adda247.com/",
  },
];

const SPECIAL_PROVIDERS: Record<string, ProviderDef[]> = {
  gate: [
    {
      provider: "Testbook",
      price: 0,
      numTests: 15,
      features: "Full-length GATE mocks; subject-wise tests; previous year papers; detailed solutions",
      url: "https://testbook.com/",
    },
    {
      provider: "GATE Academy",
      price: 499,
      numTests: 20,
      features: "Full-length mocks; subject-wise practice; previous year papers; performance analysis",
      url: "https://gateacademy.in/",
    },
    {
      provider: "MADE EASY",
      price: 599,
      numTests: 25,
      features: "Full-length test series; topic tests; video solutions; exam analysis",
      url: "https://www.madeeasy.in/",
    },
  ],
  cat: [
    {
      provider: "Testbook",
      price: 0,
      numTests: 12,
      features: "Full-length CAT mocks; sectional tests; previous year papers; percentile analysis",
      url: "https://testbook.com/",
    },
    {
      provider: "IMS Learning Resources",
      price: 999,
      numTests: 25,
      features: "Full-length mocks; sectionals; video analysis; percentile prediction",
      url: "https://www.imsindia.com/",
    },
    {
      provider: "Career Launcher",
      price: 1199,
      numTests: 30,
      features: "Full-length mocks; topic tests; video solutions; mentorship sessions",
      url: "https://www.careerlauncher.com/",
    },
  ],
  defence: [
    {
      provider: "Testbook",
      price: 0,
      numTests: 15,
      features: "Full-length mocks; subject tests; previous year papers; performance analysis",
      url: "https://testbook.com/",
    },
    {
      provider: "Adda247",
      price: 299,
      numTests: 24,
      features: "Full-length tests; section-wise practice; e-books; doubt support",
      url: "https://www.adda247.com/",
    },
    {
      provider: "SSBCrack Exams",
      price: 499,
      numTests: 30,
      features: "Full-length mocks; SSB interview material; previous year papers; solutions",
      url: "https://www.ssbcrackexams.com/",
    },
  ],
  upsc: [
    {
      provider: "Testbook",
      price: 0,
      numTests: 10,
      features: "Full-length Prelims mocks; subject tests; previous year papers; performance analysis",
      url: "https://testbook.com/",
    },
    {
      provider: "VisionIAS",
      price: 750,
      numTests: 20,
      features: "Full-length Prelims and Mains tests; current affairs; evaluation and feedback",
      url: "https://visionias.in/",
    },
    {
      provider: "ForumIAS",
      price: 499,
      numTests: 16,
      features: "Full-length mocks; sectional tests; answer writing practice; discussion videos",
      url: "https://forumias.com/",
    },
  ],
};

function providersFor(exam: ExamConfig): ProviderDef[] {
  if (exam.slug === "gate") return SPECIAL_PROVIDERS.gate;
  if (exam.category === "Management") return SPECIAL_PROVIDERS.cat;
  if (exam.category === "Defence") return SPECIAL_PROVIDERS.defence;
  if (exam.slug === "upsc-civil-services") return SPECIAL_PROVIDERS.upsc;
  return DEFAULT_PROVIDERS;
}

export function buildMockSeeds(): MockSeed[] {
  const seeds: MockSeed[] = [];
  for (const exam of examData) {
    const providers = providersFor(exam);
    const names = [
      `${exam.shortName} 2027 Mock Test Series`,
      `${exam.name} Test Series`,
      `${exam.shortName} Champion Mock Tests`,
    ];
    providers.forEach((provider, index) => {
      seeds.push({
        name: names[index],
        provider: provider.provider,
        price: provider.price,
        numTests: provider.numTests + (exam.id % 4),
        features: provider.features,
        url: provider.url,
        examSlugs: [exam.slug],
      });
    });
  }
  return seeds;
}
