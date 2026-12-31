import * as nuEdenVerse from './about.json' with {type: 'json'};

enum Dependency {
  Time = 'Time',
  Money = 'Money',
  MentalHealth = 'MentalHealth',
  PhysicalHealth = 'PhysicalHealth',
  University = 'University',
  Career = 'Career',
  Family = 'Family',
  Life = 'Life',
}

enum Situation {
  Incapacitated = 'incapacitated',
  HardFailure = 'hardFailure',
  SoftFailure = 'softFailure',
  CrisisMode = 'crisisMode',
  PastDeadline = 'pastDeadline',
  KeepGoing = 'keepGoing',
  Done = 'done',
}

enum SpendingMode {
  SurvivalOnly = 'survivalOnly',
  Normal = 'normal',
}

enum SocialPresence {
  Minimal = 'minimal',
  Full = 'full',
  Gone = 'gone',
}

enum FailureKind {
  Hard = 'hard',
  Soft = 'soft',
}

type Debt<T extends string = 'marks'> = {
  kind: T;
  amount: number;
  next?: Debt<
    T extends 'marks' ? 'time'
    : T extends 'time' ? 'money'
    : 'unpayable'
  >;
};

type ConstraintLoop<T = Dependency> =
  {node: T; feeds: ConstraintLoop<T>} | {node: T; terminal: true};

type Equation<Vars extends PropertyKey = Dependency> = {
  readonly vars: readonly Vars[];
  without<V extends Vars>(variable: V): Equation<Exclude<Vars, V>>;
};

type RunwayMs = number & {readonly brand: 'millisecondsUntilDeadline'};
type Balance = number & {readonly brand: 'bankBalance'};

type Trimester = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
type WithdrawnGrade = 'w';
type NumericGPA = number & {readonly brand: 'gpa'};
type GPA = NumericGPA | WithdrawnGrade;
type NonEmptyGPAs = readonly [GPA, ...GPA[]];
type GPAAverage<T extends readonly GPA[]> =
  T extends readonly [] ? never
  : Extract<T[number], NumericGPA> extends never ? never
  : number & {readonly brand: 'gpaAverage'};

type Alarmed =
  | {readonly balance: Balance | number; readonly gpa: GPAAverage<NonEmptyGPAs>}
  | boolean;

type KillList =
  'nuEden' | 'art' | 'commissions' | 'storefront' | 'socialMedia' | 'channel';

interface BankAccount {
  balance: Balance | number;
  card?: string;
  joint?: string;
}

interface UniversityState {
  gpas: readonly GPA[];
  withdrawn: boolean;
  trimesters?: number;
}

interface Parents {
  hasFoundOut(alarm: Alarmed): boolean;
}

interface NuEdenProject {
  title: 'nu-Eden: Sundered Skies';
  deadline: typeof DEADLINE;
  underThreat?: boolean;
  suspended?: boolean;
}

interface LifeSupport {
  bank: BankAccount;
  socialMedia?: SocialPresence | boolean | string;
  commissions?: boolean;
  storefront?: boolean;
  channel?: boolean;
  art?: boolean;
}

interface PersonalState extends LifeSupport {
  alive: boolean;
  well: boolean;
  uni: UniversityState;
  parents: Parents;
  nuEden: NuEdenProject | true | null | undefined;
  crisis?: boolean;
  inCrisis?: boolean;
  spending?: SpendingMode | string;
  runway?: number;
  until?: RunwayMs | number;
  hardFailure?: boolean;
  softFailure?: boolean;
  note?: string;
}

interface RunwayTick extends PersonalState {
  runway: number;
  until: number;
  hardFailure: false;
  softFailure: false;
}

interface CrisisTick extends PersonalState {
  runway: number;
  until: number;
  inCrisis: true;
  socialMedia: SocialPresence.Minimal | 'minimal';
  spending: SpendingMode.SurvivalOnly | 'survivalOnly';
  note: string;
}

type UltimatumYield = RunwayTick | CrisisTick | PersonalState;

type UltimatumResult =
  | PersonalState
  | RockBottom
  | void
  | {nuEden: true; note: 'I did it. I finished.'};

class Failure extends Error {
  override readonly name = 'Failure';
}

class RockBottom extends AggregateError {
  override readonly name = 'RockBottom';
  constructor(errors: readonly unknown[], message: string) {
    super([...errors], message);
  }
}

class Collapse extends Failure {
  readonly reason: string;
  readonly cause: unknown;

  constructor(reason: string, cause: unknown) {
    super(reason);
    this.reason = reason;
    this.cause = cause;
  }
}

let DEPENDENCIES: readonly Dependency[] = (
  Object.values(Dependency) as Dependency[]
).sort((a, b) => b.length - a.length || b.localeCompare(a));

let errorList: Error[] = DEPENDENCIES.map(
  errorType =>
    new Error(
      `I failed to keep my ${errorType
        .replace(/\B[A-Z]/gu, (l: string) => ' ' + l)
        .toLowerCase()} from falling apart.\nI should've done better.`,
      {cause: errorType},
    ),
);

let stakes: number = Math.random();
let DEADLINE: number = Date.parse('2030-10-11T12:00:00.000Z');
let MIN_BALANCE = 250 as const;

let keepGoing: Promise<never>[] = DEPENDENCIES.map(errorType =>
  Promise.reject(new Error('I had enough.', {cause: errorType})),
);

let KILL_KEYS = [
  'nuEden',
  'art',
  'commissions',
  'storefront',
  'socialMedia',
  'channel',
] as const satisfies readonly KillList[];

let BANK_KILL_KEYS = ['card', 'joint'] as const;

let CRISIS_SHED_KEYS = ['commissions', 'storefront', 'socialMedia'] as const;

let DONE_CLEANUP_KEYS = [
  'inCrisis',
  'runway',
  'hardFailure',
  'softFailure',
  'until',
] as const;

let equation: Equation<Dependency> = {
  vars: DEPENDENCIES,
  without<V extends Dependency>(variable: V): Equation<Exclude<Dependency, V>> {
    let next = DEPENDENCIES.filter(
      (d): d is Exclude<Dependency, V> => d != variable,
    );
    return {
      vars: next,
      without(v) {
        return equation.without(v as Dependency) as never;
      },
    };
  },
};

type ManifestoLoop = ConstraintLoop<Dependency>;

let manifestoLoop: ManifestoLoop = {
  node: Dependency.Money,
  feeds: {
    node: Dependency.Time,
    feeds: {
      node: Dependency.University,
      feeds: {
        node: Dependency.Career,
        feeds: {
          node: Dependency.Family,
          feeds: {
            node: Dependency.MentalHealth,
            feeds: {
              node: Dependency.PhysicalHealth,
              feeds: {node: Dependency.Life, terminal: true},
            },
          },
        },
      },
    },
  },
};

type DebtChain = Debt<'marks'>;

function asGPA(n: number): NumericGPA {
  return n as NumericGPA;
}

function isNumericGpa(g: GPA): g is NumericGPA {
  return typeof g == 'number';
}

function hasWithdrawnGrade(gpas: readonly GPA[]): boolean {
  return gpas.some(g => g == 'w');
}

function averageGpa<T extends readonly GPA[]>(gpas: T): GPAAverage<T> {
  let numeric = gpas.filter(isNumericGpa);
  if (numeric.length == 0) {
    throw new RangeError(
      gpas.length == 0 ?
        'Cannot average an empty GPA list.'
      : 'Cannot average GPA list that is only withdrawals (w).',
    );
  }
  let sum = numeric.reduce((a, b) => a + b, 0);
  return (sum / numeric.length) as GPAAverage<T>;
}

function tryAverageGpa(gpas: readonly GPA[]): GPAAverage<NonEmptyGPAs> | null {
  if (!gpas.some(isNumericGpa)) return null;
  return averageGpa(gpas as NonEmptyGPAs);
}

function compoundDebt(missedAssignment: number): DebtChain {
  let marks: Debt<'marks'> = {kind: 'marks', amount: missedAssignment};
  let time: Debt<'time'> = {kind: 'time', amount: missedAssignment * 7};
  let money: Debt<'money'> = {kind: 'money', amount: time.amount * 40};
  let unpayable: Debt<'unpayable'> = {kind: 'unpayable', amount: money.amount};
  marks.next = time;
  time.next = money;
  money.next = unpayable;
  return marks;
}

function walkLoop(
  loop: ManifestoLoop,
  visit: (node: Dependency) => void,
): void {
  visit(loop.node);
  if ('terminal' in loop && loop.terminal) return;
  if ('feeds' in loop) walkLoop(loop.feeds, visit);
}

function psychologicalRunway(
  balance: number,
  parentPatience: number = MIN_BALANCE,
): number {
  return Math.max(0, balance - parentPatience);
}

function financialRunwayDays(balance: number, burnPerDay: number): number {
  if (burnPerDay <= 0) return Infinity;
  return balance / burnPerDay;
}

function actualRunway(
  balance: number,
  burnPerDay: number,
  parentPatience: number = MIN_BALANCE,
): {financial: number; psychological: number; usable: number} {
  let financial = financialRunwayDays(balance, burnPerDay);
  let psychological = psychologicalRunway(balance, parentPatience);
  let psychDays = burnPerDay > 0 ? psychological / burnPerDay : Infinity;
  return {financial, psychological, usable: Math.min(financial, psychDays)};
}

function purchaseCostInRunway(
  price: number,
  burnPerDay: number,
): {days: number; weeks: number; months: number; years: number} {
  let days = burnPerDay > 0 ? price / burnPerDay : Infinity;
  return {days, weeks: days / 7, months: days / 30, years: days / 365};
}

function burnMonth(balance: number, monthlyBurn: number): number {
  return Math.max(0, balance - monthlyBurn);
}

function guillotineArmed(bank: BankAccount): boolean {
  return 'card' in bank || 'joint' in bank;
}

let COST_PER_CREDIT = 181.5 as const;
let DEGREE_TOTAL_CREDITS = 240 as const;

type ModuleCategory = 'csd' | 'des' | 'mat' | 'sit' | 'prj';

interface CatalogModule {
  code: string;
  title: string;
  credits: number;
  category: ModuleCategory;
}

interface CatalogTrimester {
  year: 1 | 2 | 3 | 4;
  trimester: 1 | 2 | 3;
  label?: string;
  modules: ReadonlyArray<{code: string; credits: number}>;
}

let BSCS_IMGD_MODULES = [
  {
    code: 'CSD 1101',
    title: 'Computer Environment',
    credits: 6,
    category: 'csd',
  },
  {
    code: 'CSD 1121',
    title: 'High-level Programming 1',
    credits: 6,
    category: 'csd',
  },
  {
    code: 'CSD 1171',
    title: 'High-level Programming 2',
    credits: 6,
    category: 'csd',
  },
  {
    code: 'CSD 1130',
    title: 'Game Implementation Techniques',
    credits: 5,
    category: 'csd',
  },
  {code: 'CSD 2182', title: 'Operating Systems', credits: 6, category: 'csd'},
  {
    code: 'CSD 2126',
    title: 'Modern C++ Design Patterns',
    credits: 6,
    category: 'csd',
  },
  {code: 'CSD 2183', title: 'Data Structures', credits: 6, category: 'csd'},
  {
    code: 'CSD 3183',
    title: 'Artificial Intelligence for Games',
    credits: 6,
    category: 'csd',
  },
  {code: 'CSD 3131', title: 'Algorithm Analysis', credits: 6, category: 'csd'},
  {code: 'CSD 3186', title: 'Machine Learning', credits: 6, category: 'csd'},
  {
    code: 'CSD 3156',
    title: 'Mobile and Cloud Computing',
    credits: 6,
    category: 'csd',
  },
  {
    code: 'CSD 3121',
    title: 'Developing Immersive Applications',
    credits: 6,
    category: 'csd',
  },
  {
    code: 'CSD 3126',
    title: 'User Interface and User Experience Design',
    credits: 6,
    category: 'csd',
  },
  {
    code: 'CSD 2511',
    title: 'Introduction to Game Design',
    credits: 6,
    category: 'des',
  },
  {
    code: 'CSD 2513',
    title: 'System Design Methods',
    credits: 6,
    category: 'des',
  },
  {code: 'CSD 2541', title: 'Level Design', credits: 6, category: 'des'},
  {
    code: 'CSD 3516',
    title: 'Technical Design Methods',
    credits: 6,
    category: 'des',
  },
  {
    code: 'CSD 2702',
    title: 'Introduction to Psychology',
    credits: 6,
    category: 'des',
  },
  {
    code: 'CSD 1241',
    title: 'Linear Algebra & Geometry',
    credits: 6,
    category: 'mat',
  },
  {
    code: 'CSD 1251',
    title: 'Calculus and Analytic Geometry 1',
    credits: 6,
    category: 'mat',
  },
  {
    code: 'CSD 2201',
    title: 'Calculus and Analytic Geometry 2',
    credits: 6,
    category: 'mat',
  },
  {
    code: 'CSD 2259',
    title: 'Discrete Mathematics',
    credits: 6,
    category: 'mat',
  },
  {
    code: 'CSD 2301',
    title: 'Motion Dynamics and Lab',
    credits: 6,
    category: 'mat',
  },
  {code: 'CSD 2251', title: 'Linear Algebra', credits: 6, category: 'mat'},
  {
    code: 'CSD 3241',
    title: 'Probability and Statistics',
    credits: 6,
    category: 'mat',
  },
  {
    code: 'UDC 1001',
    title: 'Digital Competency Essentials',
    credits: 2,
    category: 'sit',
  },
  {
    code: 'UCS 1001',
    title: 'Critical Thinking and Communicating',
    credits: 4,
    category: 'sit',
  },
  {code: 'UDE 2222', title: 'Design Innovation', credits: 6, category: 'sit'},
  {
    code: 'USI 2001',
    title: 'Social Innovation Project',
    credits: 3,
    category: 'sit',
  },
  {
    code: 'CSD 1401',
    title: 'Software Engineering Project 1',
    credits: 6,
    category: 'prj',
  },
  {
    code: 'CSD 1451',
    title: 'Software Engineering Project 2',
    credits: 6,
    category: 'prj',
  },
  {
    code: 'CSD 2401',
    title: 'Software Engineering Project 3',
    credits: 6,
    category: 'prj',
  },
  {
    code: 'CSD 2451',
    title: 'Software Engineering Project 4',
    credits: 6,
    category: 'prj',
  },
  {
    code: 'CSD 3401',
    title: 'Software Engineering Project 5',
    credits: 6,
    category: 'prj',
  },
  {
    code: 'CSD 3451',
    title: 'Software Engineering Project 6',
    credits: 6,
    category: 'prj',
  },
  {code: 'CSD 4401', title: 'Capstone Project', credits: 10, category: 'prj'},
  {
    code: 'CSD 4902',
    title: 'Integrated Work Study Programme (IWSP)',
    credits: 30,
    category: 'prj',
  },
] as const satisfies readonly CatalogModule[];

let BSCS_IMGD_TRIMESTERS = [
  {
    year: 1,
    trimester: 1,
    modules: [
      {code: 'CSD 1101', credits: 6},
      {code: 'CSD 1121', credits: 6},
      {code: 'CSD 1241', credits: 6},
      {code: 'CSD 1401', credits: 6},
      {code: 'UDC 1001', credits: 2},
      {code: 'CSD 4902A', credits: 0},
    ],
  },
  {
    year: 1,
    trimester: 2,
    modules: [
      {code: 'CSD 1130', credits: 5},
      {code: 'CSD 1171', credits: 6},
      {code: 'CSD 1251', credits: 6},
      {code: 'CSD 1451', credits: 6},
      {code: 'UCS 1001', credits: 4},
      {code: 'CSD 4902A', credits: 0},
    ],
  },
  {
    year: 1,
    trimester: 3,
    modules: [
      {code: 'CSD 2511', credits: 6},
      {code: 'CSD 2126', credits: 6},
      {code: 'UDE 2222', credits: 6},
      {code: 'CSD 4902A', credits: 0},
    ],
  },
  {
    year: 2,
    trimester: 1,
    modules: [
      {code: 'CSD 2182', credits: 6},
      {code: 'CSD 2183', credits: 6},
      {code: 'CSD 2201', credits: 6},
      {code: 'CSD 2401', credits: 6},
      {code: 'CSD 4902', credits: 30},
      {code: 'USI 2001', credits: 3},
    ],
  },
  {
    year: 2,
    trimester: 2,
    modules: [
      {code: 'CSD 2259', credits: 6},
      {code: 'CSD 2301', credits: 6},
      {code: 'CSD 2451', credits: 6},
      {code: 'CSD 2513', credits: 6},
      {code: 'CSD 3121', credits: 6},
    ],
  },
  {
    year: 2,
    trimester: 3,
    label: 'OIP',
    modules: [
      {code: 'CSD 2251', credits: 6},
      {code: 'CSD 2541', credits: 6},
      {code: 'CSD 2702', credits: 6},
      {code: 'CSD 3183', credits: 6},
    ],
  },
  {
    year: 3,
    trimester: 1,
    modules: [
      {code: 'CSD 3131', credits: 6},
      {code: 'CSD 3241', credits: 6},
      {code: 'CSD 3401', credits: 6},
      {code: 'CSD 3516', credits: 6},
    ],
  },
  {
    year: 3,
    trimester: 2,
    modules: [
      {code: 'CSD 3126', credits: 6},
      {code: 'CSD 3156', credits: 6},
      {code: 'CSD 3186', credits: 6},
      {code: 'CSD 3451', credits: 6},
    ],
  },
  {
    year: 3,
    trimester: 3,
    modules: [
      {code: 'CSD 4401', credits: 3},
      {code: 'CSD 4902B', credits: 10},
    ],
  },
  {
    year: 4,
    trimester: 1,
    modules: [
      {code: 'CSD 4401', credits: 3},
      {code: 'CSD 4902B', credits: 10},
    ],
  },
  {
    year: 4,
    trimester: 2,
    modules: [
      {code: 'CSD 4401', credits: 4},
      {code: 'CSD 4902B', credits: 10},
    ],
  },
] as const satisfies readonly CatalogTrimester[];

function liquidationDamages(trimestersCompleted: Trimester | 0): number {
  let n = Math.max(1, trimestersCompleted || 1);
  let term = BSCS_IMGD_TRIMESTERS[n - 1];
  if (!term) return COST_PER_CREDIT * 26;
  return trimesterCost(term);
}

function creditsOf(modules: ReadonlyArray<{credits: number}>): number {
  return modules.reduce((sum, m) => sum + m.credits, 0);
}

function costOfCredits(
  credits: number,
  rate: number = COST_PER_CREDIT,
): number {
  return credits * rate;
}

function moduleCost(module: {credits: number}): number {
  return costOfCredits(module.credits);
}

function trimesterCredits(term: (typeof BSCS_IMGD_TRIMESTERS)[number]): number {
  return creditsOf(term.modules);
}

function trimesterCost(term: (typeof BSCS_IMGD_TRIMESTERS)[number]): number {
  return costOfCredits(trimesterCredits(term));
}

function categoryCredits(category: ModuleCategory): number {
  return BSCS_IMGD_MODULES.filter(m => m.category == category).reduce(
    (sum, m) => sum + m.credits,
    0,
  );
}

function degreeCredits(): number {
  return creditsOf(BSCS_IMGD_MODULES);
}

function degreeCost(rate: number = COST_PER_CREDIT): number {
  return costOfCredits(degreeCredits(), rate);
}

function yearCost(year: 1 | 2 | 3 | 4): number {
  return BSCS_IMGD_TRIMESTERS.filter(t => t.year == year).reduce(
    (sum, term) => sum + trimesterCost(term),
    0,
  );
}

function tuitionBreakdown() {
  let byCategory = {
    csd: categoryCredits('csd'),
    des: categoryCredits('des'),
    mat: categoryCredits('mat'),
    sit: categoryCredits('sit'),
    prj: categoryCredits('prj'),
  } as const;

  let byTrimester = BSCS_IMGD_TRIMESTERS.map(term => ({
    year: term.year,
    trimester: term.trimester,
    label: 'label' in term ? term.label : undefined,
    credits: trimesterCredits(term),
    cost: trimesterCost(term),
    modules: term.modules.map(m => ({...m, cost: moduleCost(m)})),
  }));

  let totalCredits = degreeCredits();
  let totalCost = degreeCost();

  console.assert(
    totalCredits == DEGREE_TOTAL_CREDITS,
    `Expected ${DEGREE_TOTAL_CREDITS} credits, got ${totalCredits}`,
  );
  console.assert(
    byCategory.csd == 77
      && byCategory.des == 30
      && byCategory.mat == 42
      && byCategory.sit == 15
      && byCategory.prj == 76,
    'Category credit totals do not match DigiPen catalog subtotals.',
  );
  console.assert(
    totalCost == DEGREE_TOTAL_CREDITS * COST_PER_CREDIT,
    `Expected $${DEGREE_TOTAL_CREDITS * COST_PER_CREDIT}, got $${totalCost}`,
  );

  return {
    ratePerCredit: COST_PER_CREDIT,
    totalCredits,
    totalCost,
    byCategory: {
      csd: {credits: byCategory.csd, cost: costOfCredits(byCategory.csd)},
      des: {credits: byCategory.des, cost: costOfCredits(byCategory.des)},
      mat: {credits: byCategory.mat, cost: costOfCredits(byCategory.mat)},
      sit: {credits: byCategory.sit, cost: costOfCredits(byCategory.sit)},
      prj: {credits: byCategory.prj, cost: costOfCredits(byCategory.prj)},
    },
    byTrimester,
    byYear: {1: yearCost(1), 2: yearCost(2), 3: yearCost(3), 4: yearCost(4)},
    source:
      'https://singapore-digipen-catalog.cleancatalog.io/computer-science/bachelor-of-science/computer-science-in-interactive-media-and-game-development',
  } as const;
}

let BSCS_IMGD_TUITION = tuitionBreakdown();

function softFailureTriggered(state: PersonalState): boolean {
  let {
    uni: {gpas, withdrawn},
    bank: {balance},
    parents: {hasFoundOut},
  } = state;

  if (withdrawn && hasFoundOut(true)) return true;

  let gpa = tryAverageGpa(gpas);
  if (gpa == null) {
    return hasWithdrawnGrade(gpas) ?
        hasFoundOut(true)
      : hasFoundOut(balance <= MIN_BALANCE * 4);
  }

  return hasFoundOut({balance, gpa}) || (gpa < 2 && hasFoundOut(true));
}

function enterCrisis(state: PersonalState, balance: number): CrisisTick {
  shedKeys(state, [...CRISIS_SHED_KEYS]);
  state.crisis = true;
  state.inCrisis = true;
  state.socialMedia = SocialPresence.Minimal;
  state.spending = SpendingMode.SurvivalOnly;
  if (state.nuEden && typeof state.nuEden == 'object') {
    state.nuEden.underThreat = true;
  }

  let runway = actualRunway(balance, 25, MIN_BALANCE);
  let debt = compoundDebt(1);
  let chain: Dependency[] = [];
  walkLoop(manifestoLoop, node => chain.push(node));
  let moneyDebt = debt.next?.next?.amount ?? 0;

  return {
    ...state,
    runway: balance,
    inCrisis: true,
    socialMedia: SocialPresence.Minimal,
    spending: SpendingMode.SurvivalOnly,
    until: DEADLINE - Date.now(),
    note: `I only have a number. Usable runway ≈${Math.floor(runway.usable)} days. Compounded money-debt $${moneyDebt}. Loop depth ${chain.length}.`,
  };
}

function killLifeSupport(state: PersonalState): void {
  shedKeys(state, [...KILL_KEYS]);
  if (state.bank) {
    shedKeys(state.bank, [...BANK_KILL_KEYS]);
    state.bank = {balance: 0};
  }
  delete state.nuEden;
}

function hydratePersonalState(
  project: typeof nuEdenVerse,
  overrides: Partial<PersonalState> = {},
): PersonalState {
  let nuEden: NuEdenProject = {
    title: 'nu-Eden: Sundered Skies',
    deadline: DEADLINE,
    underThreat: Boolean((project as {underThreat?: boolean}).underThreat),
    suspended: Boolean((project as {suspended?: boolean}).suspended),
  };

  return {
    alive: true,
    well: true,
    bank: {balance: 1200, card: 'debit', joint: 'family'},
    uni: {
      gpas: [asGPA(3.2), asGPA(2.8), 'w', asGPA(1.9)] as NonEmptyGPAs,
      withdrawn: false,
      trimesters: 1,
    },
    parents: {
      hasFoundOut(alarm: Alarmed): boolean {
        if (typeof alarm == 'boolean') return alarm;
        return alarm.balance <= MIN_BALANCE * 4 || Number(alarm.gpa) < 2;
      },
    },
    nuEden,
    commissions: true,
    storefront: true,
    socialMedia: SocialPresence.Full,
    art: true,
    channel: true,
    spending: SpendingMode.Normal,
    ...overrides,
  };
}

function classifySituation(state: PersonalState): Situation {
  let {
    alive,
    well,
    bank: {balance},
  } = state;

  if (!alive || !well) return Situation.Incapacitated;
  if (balance <= 0) return Situation.HardFailure;
  if (softFailureTriggered(state)) return Situation.SoftFailure;
  if (stakes >= Math.random()) return Situation.CrisisMode;
  if (Date.now() > DEADLINE) return Situation.PastDeadline;
  if (state.nuEden == true) return Situation.Done;
  return Situation.KeepGoing;
}

function shedKeys<T extends object, K extends keyof T>(
  target: T,
  keys: readonly K[],
): void {
  for (let key of keys) delete target[key];
}

async function* nuEdenUltimatum(
  yoursTruly: PersonalState,
): AsyncGenerator<UltimatumYield, UltimatumResult, void> {
  let unemployedMonths = 0;

  for (;;) {
    let situation = classifySituation(yoursTruly);
    let {
      bank: {balance},
    } = yoursTruly;

    switch (situation) {
      case Situation.Incapacitated: {
        for (let key of ['alive', 'well'] as const) yoursTruly[key] = false;
        yoursTruly.nuEden = null;
        return yoursTruly;
      }

      case Situation.CrisisMode: {
        debugger;
        console.assert(
          balance > 0,
          'Crisis mode with zero balance is just hard failure.',
        );

        if (guillotineArmed(yoursTruly.bank)) {
          let cost = purchaseCostInRunway(40, 25);
          if (cost.days > 3) {
            yoursTruly.bank.balance = burnMonth(
              Number(yoursTruly.bank.balance),
              0,
            );
          }
        }

        yield enterCrisis(yoursTruly, Number(balance));

        if (balance > 0) break;
      }

      case Situation.HardFailure:
      case Situation.SoftFailure: {
        killLifeSupport(yoursTruly);
        throw new AggregateError(
          [...errorList],
          `Fuck it. I give up. (${situation == Situation.HardFailure ? FailureKind.Hard : FailureKind.Soft})`,
        );
      }

      case Situation.PastDeadline: {
        yoursTruly.nuEden = null;
        return new RockBottom(
          DEPENDENCIES.filter(d => d != Dependency.University),
          'I still failed. I surrender.',
        );
      }

      case Situation.KeepGoing: {
        unemployedMonths += 1;
        yoursTruly.bank.balance = burnMonth(
          Number(yoursTruly.bank.balance),
          800,
        );

        let damages = liquidationDamages(
          (yoursTruly.uni.trimesters ?? 1) as Trimester,
        );
        let runway = actualRunway(
          Number(yoursTruly.bank.balance),
          800 / 30,
          MIN_BALANCE,
        );

        if (runway.usable < 14 && Number(yoursTruly.bank.balance) < damages) {
          yoursTruly.inCrisis = true;
        }

        try {
          await Promise.any(keepGoing);
        } catch (failures: unknown) {
          let agg = failures as AggregateError | undefined;
          if (agg?.errors?.length)
            throw new Collapse(
              'There is nothing left to keep going with.',
              agg.errors,
            );
          return;
        }

        let tick: RunwayTick = {
          ...yoursTruly,
          runway: Number(yoursTruly.bank.balance),
          hardFailure: false,
          softFailure: false,
          until: DEADLINE - Date.now(),
          note: `Month ${unemployedMonths}. Usable runway ~${Math.floor(runway.usable)} days.`,
        };
        yield tick;
        break;
      }

      case Situation.Done: {
        shedKeys(yoursTruly, [...DONE_CLEANUP_KEYS]);
        return {...yoursTruly, nuEden: true, note: 'I did it. I finished.'};
      }
    }
  }
}

for await (let state of nuEdenUltimatum(hydratePersonalState(nuEdenVerse))) {
  debugger;
  console.assert(
    (state as UltimatumYield)?.runway != null
      && (state as UltimatumYield).runway! > 0
      && !(state as CrisisTick).inCrisis
      && !!(state as PersonalState).nuEden,
    'The account is on life support. If this fires, everything else is already lost.',
  );
}

export {
  Dependency,
  Situation,
  SpendingMode,
  SocialPresence,
  FailureKind,
  Failure,
  RockBottom,
  Collapse,
  nuEdenUltimatum,
  equation,
  manifestoLoop,
  DEADLINE,
  MIN_BALANCE,
  COST_PER_CREDIT,
  DEGREE_TOTAL_CREDITS,
  BSCS_IMGD_MODULES,
  BSCS_IMGD_TRIMESTERS,
  BSCS_IMGD_TUITION,
  averageGpa,
  tryAverageGpa,
  compoundDebt,
  actualRunway,
  purchaseCostInRunway,
  burnMonth,
  guillotineArmed,
  liquidationDamages,
  softFailureTriggered,
  hydratePersonalState,
  asGPA,
  isNumericGpa,
  hasWithdrawnGrade,
  creditsOf,
  costOfCredits,
  moduleCost,
  trimesterCredits,
  trimesterCost,
  categoryCredits,
  degreeCredits,
  degreeCost,
  yearCost,
  tuitionBreakdown,
};

export type {
  Debt,
  ConstraintLoop,
  Equation,
  PersonalState,
  BankAccount,
  UniversityState,
  Parents,
  NuEdenProject,
  RunwayTick,
  CrisisTick,
  UltimatumYield,
  UltimatumResult,
  Alarmed,
  KillList,
  ManifestoLoop,
  DebtChain,
  GPAAverage,
  NonEmptyGPAs,
  Trimester,
  GPA,
  NumericGPA,
  WithdrawnGrade,
  Balance,
  RunwayMs,
  ModuleCategory,
  CatalogModule,
  CatalogTrimester,
};
