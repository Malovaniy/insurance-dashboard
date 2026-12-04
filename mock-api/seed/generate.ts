/**
 * Deterministic seed generator for the mock API.
 *
 * The first records mirror the provided designs exactly; the rest are produced
 * with a seeded PRNG so the dataset is large enough for filtering, sorting and
 * pagination while staying reproducible.
 *
 * Usage: npx tsx mock-api/seed/generate.ts  (writes mock-api/db.json)
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

type Appetite = 'High' | 'Medium' | 'Cautious';
type AccountStatus = 'Active' | 'Under review' | 'Prospect';
type PolicyStatus = 'Active' | 'Pending' | 'Expired';
type Queue = 'assigned' | 'pending' | 'referrals';
type WorkStatus = 'New' | 'Pending Review' | 'Completed';
type Stage = 'submitted' | 'review' | 'quote' | 'bind' | 'issue' | 'renew';

interface SeedAccount {
  id: number;
  name: string;
  type: string;
  segment: string;
  line: string;
  broker: string;
  owner: string;
  underwriter: string;
  renewalDate: string;
  premium: number;
  ratedPremium: number;
  lossRatio: number;
  appetite: Appetite;
  status: AccountStatus;
  triage: number;
  winnabilityScore: number;
  accountNo: string;
  address: { street: string; city: string };
  stage: Stage;
}

interface SeedPolicy {
  id: number;
  accountId: number;
  policyNo: string;
  lob: string;
  premium: number;
  status: PolicyStatus;
  effective: string | null;
  expiration: string | null;
  expiringTech: number;
  expiringPremium: number;
  renewalToTech: number;
  renewalTech: number;
  renewalPremium: number;
  lossRatio: number | null;
  excess: boolean;
}

/* ---------- deterministic PRNG (mulberry32) ---------- */
let state = 20250416;
function random(): number {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const int = (min: number, max: number): number => Math.floor(random() * (max - min + 1)) + min;
function pick<T>(items: readonly T[]): T {
  return items[int(0, items.length - 1)] as T;
}
const roundTo = (value: number, step: number): number => Math.round(value / step) * step;
const isoDate = (year: number, month: number, day: number): string =>
  `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

/* ---------- reference data ---------- */
const BROKERS = [
  'Willis Towers',
  'Aon Risk',
  'Marsh McLennan',
  'Gallagher',
  'Lockton',
  'Hub International',
];
const UNDERWRITERS = ['Kate Johnson', 'Arthur Reed', 'Jane Doe', 'Michael Roberts'];
const LINES = [
  'D&O Liability',
  'Medical Malpractice',
  'Marine Cargo',
  'Environmental Liability',
  'Cyber Liability',
  'Property',
  'General Liability',
  'Product Liability',
  'Workers Comp',
];
const TYPES = [
  'Large Enterprise',
  'Mid-Market',
  'Small Business',
  'Energy Sector',
  'Shipping/Logistics',
];
const CITIES = [
  'Seattle, WA 98104',
  'Austin, TX 78701',
  'Boston, MA 02110',
  'Denver, CO 80202',
  'Chicago, IL 60601',
];
const STREETS = [
  'Harbor Boulevard',
  'Market Street',
  'Commerce Way',
  'Lake Shore Drive',
  'Congress Avenue',
];
const STAGES: Stage[] = ['submitted', 'review', 'quote', 'bind', 'issue', 'renew'];

const DESIGN_ACCOUNTS: Omit<
  SeedAccount,
  'accountNo' | 'address' | 'underwriter' | 'owner' | 'stage'
>[] = [
  {
    id: 101,
    name: 'NAMEX Tech Solutions',
    type: 'Large Enterprise',
    segment: 'Enterprise',
    line: 'D&O Liability',
    broker: 'Willis Towers',
    renewalDate: '2025-04-16',
    premium: 2_300_000,
    ratedPremium: 2_800_000,
    lossRatio: 32,
    appetite: 'High',
    status: 'Active',
    triage: 180,
    winnabilityScore: 88,
  },
  {
    id: 102,
    name: 'Alliance Healthcare Systems',
    type: 'Mid-Market',
    segment: 'Mid-Market',
    line: 'Medical Malpractice',
    broker: 'Aon Risk',
    renewalDate: '2025-06-30',
    premium: 1_700_000,
    ratedPremium: 1_900_000,
    lossRatio: 38,
    appetite: 'Medium',
    status: 'Under review',
    triage: 165,
    winnabilityScore: 74,
  },
  {
    id: 103,
    name: 'Maritime Logistics Corp',
    type: 'Shipping/Logistics',
    segment: 'Mid-Market',
    line: 'Marine Cargo',
    broker: 'Marsh McLennan',
    renewalDate: '2025-09-05',
    premium: 875_000,
    ratedPremium: 920_000,
    lossRatio: 25,
    appetite: 'High',
    status: 'Active',
    triage: 182,
    winnabilityScore: 82,
  },
  {
    id: 104,
    name: 'GreenField Energy Ltd',
    type: 'Energy Sector',
    segment: 'Mid-Market',
    line: 'Environmental Liability',
    broker: 'Aon Risk',
    renewalDate: '2025-07-22',
    premium: 1_200_000,
    ratedPremium: 1_400_000,
    lossRatio: 67,
    appetite: 'Cautious',
    status: 'Under review',
    triage: 158,
    winnabilityScore: 55,
  },
  {
    id: 105,
    name: 'Acme GmbH',
    type: 'Mid-Market',
    segment: 'Mid-Market',
    line: 'Property',
    broker: 'Gallagher',
    renewalDate: '2025-09-01',
    premium: 12_500,
    ratedPremium: 14_000,
    lossRatio: 41,
    appetite: 'Medium',
    status: 'Active',
    triage: 140,
    winnabilityScore: 63,
  },
];

const EXTRA_NAMES = [
  'NorthStar Financial Group',
  'QuantumTech Industries',
  'BlueRiver Foods',
  'Summit Construction Co',
  'Pacific Rail Holdings',
  'Helios Solar Partners',
  'Crescent Retail Group',
  'Orion Biotech',
  'Vertex Aerospace',
  'Silverline Hospitality',
  'Atlas Mining Corp',
  'Evergreen Pharma',
  'Redwood Logistics',
  'Nimbus Cloud Services',
  'Granite Insurance Brokers',
  'Lumen Media Group',
  'Ironclad Manufacturing',
  'Coastal Marine Services',
  'Pinnacle Health Network',
];

/* ---------- accounts ---------- */
const accounts: SeedAccount[] = [
  ...DESIGN_ACCOUNTS.map((account, index) => ({
    ...account,
    owner: 'Arthur Reed',
    underwriter: account.id === 103 ? 'Kate Johnson' : pick(UNDERWRITERS),
    accountNo: account.id === 103 ? '54383' : String(int(10000, 99999)),
    address:
      account.id === 103
        ? { street: '425 Harbor Boulevard, Suite 300', city: 'Seattle, WA 98104' }
        : {
            street: `${int(10, 990)} ${pick(STREETS)}`,
            city: CITIES[index % CITIES.length] as string,
          },
    stage: account.id === 103 ? ('issue' as const) : pick(STAGES),
  })),
  ...EXTRA_NAMES.map((name, index): SeedAccount => {
    const premium = roundTo(int(150_000, 3_500_000), 5_000);
    return {
      id: 106 + index,
      name,
      type: pick(TYPES),
      segment: pick(['Enterprise', 'Mid-Market', 'Small Business']),
      line: pick(LINES),
      broker: pick(BROKERS),
      owner: 'Arthur Reed',
      underwriter: pick(UNDERWRITERS),
      renewalDate: isoDate(2025, int(1, 12), int(1, 28)),
      premium,
      ratedPremium: roundTo(premium * (1 + int(-5, 25) / 100), 5_000),
      lossRatio: int(12, 82),
      appetite: pick<Appetite>(['High', 'Medium', 'Cautious']),
      status: pick<AccountStatus>(['Active', 'Active', 'Under review', 'Prospect']),
      triage: int(110, 199),
      winnabilityScore: int(35, 95),
      accountNo: String(int(10000, 99999)),
      address: { street: `${int(10, 990)} ${pick(STREETS)}`, city: pick(CITIES) },
      stage: pick(STAGES),
    };
  }),
];

/* ---------- policies ---------- */
let policyId = 5001;
let policySequence = 1;
const nextPolicyNo = (year: number): string =>
  `PL-${year}-${String(policySequence++).padStart(4, '0')}`;

function designPolicy(
  accountId: number,
  lob: string,
  policyNo: string,
  dates: [string, string] | null,
  money: [number, number, number, number, number],
  lossRatio: number | null,
  excess = false,
): SeedPolicy {
  const [expiringTech, expiringPremium, renewalToTech, renewalTech, renewalPremium] = money;
  return {
    id: policyId++,
    accountId,
    policyNo,
    lob,
    premium: renewalPremium,
    status: dates ? 'Active' : 'Pending',
    effective: dates?.[0] ?? null,
    expiration: dates?.[1] ?? null,
    expiringTech,
    expiringPremium,
    renewalToTech,
    renewalTech,
    renewalPremium,
    lossRatio,
    excess,
  };
}

const policies: SeedPolicy[] = [
  // Spec seed policy keeps its exact policy number so the uniqueness check has a known duplicate.
  designPolicy(
    105,
    'Property',
    'PL-2025-0001',
    ['2025-09-01', '2026-08-31'],
    [11_800, 12_000, 12_300, 12_400, 12_500],
    41,
  ),
  designPolicy(
    103,
    'Marine Cargo',
    'MC-2026-0212',
    ['2026-06-30', '2027-06-30'],
    [587_500, 605_000, 610_000, 620_000, 625_000],
    22,
  ),
  designPolicy(
    103,
    'General Liability',
    'GL-2026-1092',
    ['2026-06-30', '2027-06-30'],
    [160_000, 165_000, 170_000, 172_500, 175_000],
    55,
  ),
  designPolicy(103, 'Workers Comp', 'WC-2026-2371', null, [0, 0, 73_500, 75_000, 75_000], null),
  // The design's cards also show a pending Property quote with no effective date. It is an
  // excess layer, so the exposure split keeps the design's 71.4 / 20 / 8.6.
  designPolicy(
    103,
    'Property',
    'PR-2026-3184',
    null,
    [0, 0, 63_500, 64_200, 64_829.83],
    null,
    true,
  ),
  designPolicy(
    103,
    'Umbrella',
    'UM-2026-4936',
    ['2026-03-13', '2027-03-13'],
    [245_000, 250_000, 267_500, 270_000, 275_000],
    78,
    true,
  ),
];
policySequence = 2;

for (const account of accounts.filter((a) => a.id !== 103 && a.id !== 105)) {
  const lines = [
    account.line,
    ...LINES.filter((line) => line !== account.line)
      .sort(() => random() - 0.5)
      .slice(0, int(1, 3)),
  ];
  for (const lob of lines) {
    const expiringPremium = roundTo(int(40_000, 900_000), 2_500);
    const expiringTech = roundTo(expiringPremium * (1 - int(1, 6) / 100), 2_500);
    const renewalPremium = roundTo(expiringPremium * (1 + int(-4, 14) / 100), 2_500);
    const renewalTech = roundTo(renewalPremium * (1 - int(0, 3) / 100), 2_500);
    const renewalToTech = roundTo(renewalTech * (1 - int(0, 3) / 100), 2_500);
    const year = 2025 + int(0, 1);
    const month = int(1, 12);
    const day = int(1, 28);
    const pending = random() < 0.12;
    policies.push({
      id: policyId++,
      accountId: account.id,
      policyNo: nextPolicyNo(year),
      lob,
      premium: renewalPremium,
      status: pending ? 'Pending' : 'Active',
      effective: pending ? null : isoDate(year, month, day),
      expiration: pending ? null : isoDate(year + 1, month, day),
      expiringTech: pending ? 0 : expiringTech,
      expiringPremium: pending ? 0 : expiringPremium,
      renewalToTech,
      renewalTech,
      renewalPremium,
      lossRatio: pending ? null : int(10, 85),
      excess: false,
    });
  }
}

/* ---------- work queue ---------- */
interface SeedWorkItem {
  id: number;
  queue: Queue;
  originator: string;
  accountId: number;
  account: string;
  line: string;
  type: string;
  status: WorkStatus;
  priority: 'High' | 'Medium' | 'Low';
  created: string;
  due: string;
}
const accountByName = (name: string): SeedAccount => {
  const found = accounts.find((account) => account.name === name);
  if (!found) throw new Error(`Unknown account ${name}`);
  return found;
};
const designWork: [string, string, string, string, WorkStatus, string][] = [
  [
    'Sam Masters',
    'NAMEX Tech Solutions',
    'Cyber Liability',
    'Underwriter Referral',
    'New',
    '2025-04-16',
  ],
  [
    'Annalise Willis',
    'Maritime Logistics Corp',
    'Marine Cargo',
    'Underwriter Referral',
    'New',
    '2025-04-20',
  ],
  [
    'Patrick Devenport',
    'GreenField Energy Ltd',
    'Environmental',
    'Loss Control Request',
    'New',
    '2025-04-16',
  ],
  [
    'Ana Killian',
    'NorthStar Financial Group',
    'D&O Liability',
    'Underwriter Referral',
    'Pending Review',
    '2025-04-22',
  ],
  [
    'Ana Killian',
    'Alliance Healthcare Systems',
    'Medical Malpractice',
    'Email',
    'Completed',
    '2025-04-28',
  ],
  ['Me', 'QuantumTech Industries', 'Product Liability', 'Email', 'Completed', '2025-04-20'],
];
const ORIGINATORS = [
  'Sam Masters',
  'Annalise Willis',
  'Patrick Devenport',
  'Ana Killian',
  'Laura Chen',
  'Omar Haddad',
];
const WORK_TYPES = [
  'Underwriter Referral',
  'Loss Control Request',
  'Email',
  'Submission Review',
  'Renewal Review',
];
const workQueue: SeedWorkItem[] = [];
const queueSizes: Record<Queue, number> = { assigned: 12, pending: 8, referrals: 3 };
let workId = 1;
for (const [queue, size] of Object.entries(queueSizes) as [Queue, number][]) {
  for (let i = 0; i < size; i++) {
    const design = queue === 'assigned' ? designWork[i] : undefined;
    const account = design ? accountByName(design[1]) : pick(accounts);
    const created = design?.[5] ?? isoDate(2025, int(3, 5), int(1, 28));
    const [y, m, d] = created.split('-').map(Number) as [number, number, number];
    workQueue.push({
      id: workId++,
      queue,
      originator: design?.[0] ?? pick(ORIGINATORS),
      accountId: account.id,
      account: account.name,
      line: design?.[2] ?? account.line,
      type: design?.[3] ?? (queue === 'referrals' ? 'Underwriter Referral' : pick(WORK_TYPES)),
      status:
        design?.[4] ??
        (queue === 'pending'
          ? 'Pending Review'
          : pick<WorkStatus>(['New', 'New', 'Pending Review', 'Completed'])),
      priority: pick(['High', 'Medium', 'Low'] as const),
      created,
      due: isoDate(y, Math.min(m + 1, 12), d),
    });
  }
}

/* ---------- per-account insights ---------- */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
const performance = accounts.map((account) => ({
  id: account.id,
  accountId: account.id,
  lossRatioTarget: 42,
  premiumGrowth: account.id === 103 ? 12.4 : int(-30, 180) / 10,
  premiumActual:
    account.id === 103 ? 123_000_000 : roundTo(account.premium * int(40, 70), 1_000_000),
  premiumTarget:
    account.id === 103 ? 150_000_000 : roundTo(account.premium * int(70, 90), 1_000_000),
  lossRatioHistory: MONTHS.map((month, i) => ({
    month,
    value: Math.max(5, account.lossRatio + int(-8, 8) + ((MONTHS.length - i) % 3)),
  })),
}));

const DESIGN_HISTORY = [58, 66, 64, 71, 72, 67, 75, 76, 82];
const winnability = accounts.map((account) => ({
  id: account.id,
  accountId: account.id,
  score: account.winnabilityScore,
  history: MONTHS.map((month, i) => ({
    month,
    score:
      account.id === 103
        ? (DESIGN_HISTORY[i] as number)
        : i === MONTHS.length - 1
          ? account.winnabilityScore
          : Math.min(99, Math.max(20, account.winnabilityScore + int(-14, 6))),
  })),
  marketAverage: 68,
  topCompetitor: 88,
  increasing: [
    { label: 'Brokers relationship', impact: account.id === 103 ? 28 : int(15, 30) },
    { label: 'Loss history', impact: account.id === 103 ? 22 : int(10, 24) },
    { label: 'Industry growth', impact: account.id === 103 ? 16 : int(6, 18) },
    { label: 'Multiline opportunity', impact: account.id === 103 ? 11 : int(3, 12) },
  ],
  decreasing: [
    { label: 'Premium pricing', impact: account.id === 103 ? -24 : -int(12, 26) },
    { label: 'Total exposure', impact: account.id === 103 ? -18 : -int(8, 20) },
    { label: 'Loss ratio trend', impact: account.id === 103 ? -13 : -int(4, 14) },
    { label: 'Market competition', impact: account.id === 103 ? -5 : -int(2, 8) },
  ],
}));

let recommendationId = 1;
const recommendations = accounts.flatMap((account) => [
  {
    id: recommendationId++,
    accountId: account.id,
    title: 'Offer 5% premium discount in exchange for 3-year commitment',
    description:
      'Historical win rate increases 24% with multi-year commitments. Current pricing is 12% above market average. This approach would strengthen retention while maintaining adequate profitability.',
    applied: false,
  },
  {
    id: recommendationId++,
    accountId: account.id,
    title:
      account.id === 103
        ? 'Propose risk control services for cargo handling procedures'
        : `Propose risk control services for ${account.line.toLowerCase()} exposures`,
    description:
      account.id === 103
        ? 'Can potentially reduce loss ratio by 15-20% based on similar maritime accounts in your portfolio. Specific focus on loading/unloading operations would address the most frequent claim scenarios.'
        : 'Can potentially reduce loss ratio by 10-15% based on similar accounts in your portfolio. Targeted loss control visits address the most frequent claim scenarios.',
    applied: false,
  },
]);

let attentionId = 1;
const attention = accounts.flatMap((account) => [
  {
    id: attentionId++,
    accountId: account.id,
    title: 'Marine Survey Required',
    detail: 'Scheduled for 06/12/2025',
    linkLabel: 'Review details',
  },
  {
    id: attentionId++,
    accountId: account.id,
    title: 'Loss Control Complete',
    detail: 'Last inspection: 02/15/2025',
    linkLabel: 'View report',
  },
  {
    id: attentionId++,
    accountId: account.id,
    title: 'Claims Review Required',
    detail: '3 open claims // $245,000 TTL',
    linkLabel: 'View claims',
  },
]);

const compliance = accounts.map((account) => ({
  id: account.id,
  accountId: account.id,
  items: [
    { key: 'kyc', label: 'KYC verification', done: true },
    {
      key: 'documentation',
      label: 'Required Documentation',
      done: account.id === 103 || random() > 0.3,
    },
    { key: 'regulatory', label: 'Regulatory approval', done: account.id === 103 || random() > 0.3 },
    {
      key: 'financial',
      label: 'Financial Verification',
      done: account.id === 103 || random() > 0.4,
    },
  ],
}));

let messageId = 1;
const messages = accounts.flatMap((account) => [
  {
    id: messageId++,
    accountId: account.id,
    subject: 'Policy Renewal - Auto Insurance 5/15/25',
    author: 'Michael Roberts',
    sentAt: '2025-04-05T09:12:00Z',
    body: "Hello Arthur, I'm reaching out regarding the upcoming auto policy renewal for Real Estate Group, LLC. The current policy expires on 6/30/2024. Would you like to review coverage options before proceeding with the renewal? I've attached the current policy details and premium breakdown for your reference.",
    attachments: 3,
    status: 'new',
    replies: [] as { id: number; author: string; body: string; sentAt: string }[],
  },
  {
    id: messageId++,
    accountId: account.id,
    subject: 'Fwd: New Submission - BPM Real Estate - EFF 4/1/24',
    author: 'Joshua Dunmire',
    sentAt: '2025-03-25T14:30:00Z',
    body: 'Arthur, attached please find our submission for the above mentioned applicant. We have included loss runs for the past five years and a completed supplemental application.',
    attachments: 0,
    status: 'responded',
    replies: [
      {
        id: 1,
        author: 'Arthur Reed',
        body: 'Thanks Joshua, reviewing now.',
        sentAt: '2025-03-26T08:00:00Z',
      },
    ],
  },
  {
    id: messageId++,
    accountId: account.id,
    subject: 'New Quote Request - Workers Comp Insurance',
    author: 'Sarah Chen',
    sentAt: '2025-04-05T08:40:00Z',
    body: "Hi Arthur, Real Estate Group has expressed interest in adding workers compensation coverage to their insurance portfolio. I've completed the initial risk assessment based on the payroll information provided.",
    attachments: 3,
    status: 'new',
    replies: [],
  },
  {
    id: messageId++,
    accountId: account.id,
    subject: 'New Business: BPM Real Estate Group, LLC',
    author: 'Isabel Kreller',
    sentAt: '2025-02-28T16:20:00Z',
    body: "Hello Arthur, I am pleased to present you with a submission on this client's upcoming renewal. Please find the application, schedules and loss history attached.",
    attachments: 5,
    status: 'read',
    replies: [],
  },
]);

const news = [
  {
    id: 1,
    title: 'Rate hardening in Cyber market - +15% YoY',
    source: 'Insurance Journal',
    severity: 'high',
    publishedAt: '2025-04-28T10:00:00Z',
  },
  {
    id: 2,
    title: 'New capacity entering Marine market',
    source: 'Lloyd’s List',
    severity: 'medium',
    publishedAt: '2025-04-26T08:30:00Z',
  },
  {
    id: 3,
    title: 'Environmental regulatory changes in CA',
    source: 'Reuters',
    severity: 'low',
    publishedAt: '2025-04-24T15:45:00Z',
  },
  {
    id: 4,
    title: 'Reinsurance rates trend up',
    source: 'MarketWatch',
    severity: 'medium',
    publishedAt: '2025-04-20T10:00:00Z',
  },
  {
    id: 5,
    title: 'D&O pricing stabilises after three soft quarters',
    source: 'Business Insurance',
    severity: 'low',
    publishedAt: '2025-04-18T12:00:00Z',
  },
];

const portfolioGoals = {
  lossRatio: { value: 48.2, target: 55, delta: -6.8 },
  renewalRetention: { value: 88, targetMin: 85, targetMax: 90 },
  newBusiness: { value: 8_100_000, target: 12_000_000 },
  annualGwp: { value: 28_400_000, target: 42_000_000 },
};

const me = { id: 1, firstName: 'Arthur', lastName: 'Reed', initials: 'AR' };

const db = {
  me,
  accounts,
  policies,
  workQueue,
  news,
  portfolioGoals,
  performance,
  winnability,
  recommendations,
  attention,
  compliance,
  messages,
};

const target = fileURLToPath(new URL('../db.json', import.meta.url));
writeFileSync(target, `${JSON.stringify(db, null, 2)}\n`);
console.log(
  `Seed written to ${target}: ${accounts.length} accounts, ${policies.length} policies, ${workQueue.length} work items.`,
);
