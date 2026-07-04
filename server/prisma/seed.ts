import 'dotenv/config';
import pkg from '@prisma/client';

// @prisma/client ships as CommonJS; under ESM pull the constructor off default.
const { PrismaClient } = pkg;

// Prisma's datasource requires DATABASE_URL; fall back to the dev database (the
// same relative path the app uses) so the script runs without extra setup.
process.env.DATABASE_URL ||= 'file:./dev.db';

const prisma = new PrismaClient();

/**
 * Allowed enum values — mirror of the OpenAPI `Department` / `Country` enums
 * (openapi/openapi.yaml → employee.yaml). SQLite has no native enum, so these
 * are the strings the API validates against on write.
 */
const DEPARTMENTS = [
  'finance',
  'engineering',
  'hr',
  'it',
  'marketing',
  'sales',
] as const;

const COUNTRIES = [
  'india',
  'us',
  'canada',
  'singapore',
  'australia',
] as const;

const FIRST_NAMES = [
  'Ada', 'Grace', 'Alan', 'Katherine', 'Margaret', 'Linus', 'Dennis', 'Ken',
  'Barbara', 'Radia', 'Hedy', 'Shafi', 'Guido', 'Bjarne', 'James', 'Anita',
  'Tim', 'Vint', 'Leslie', 'Donald', 'Frances', 'Adele', 'Edsger', 'Niklaus',
  'John', 'Marvin', 'Claude', 'Ida', 'Noor', 'Omar', 'Priya', 'Wei', 'Sofia',
  'Diego', 'Amara', 'Yuki', 'Lena', 'Mateo', 'Aisha', 'Ravi',
];

const LAST_NAMES = [
  'Lovelace', 'Hopper', 'Turing', 'Johnson', 'Hamilton', 'Torvalds', 'Ritchie',
  'Thompson', 'Liskov', 'Perlman', 'Lamarr', 'Goldwasser', 'Rossum', 'Stroustrup',
  'Gosling', 'Borg', 'Berners-Lee', 'Cerf', 'Lamport', 'Knuth', 'Allen', 'Goldberg',
  'Dijkstra', 'Wirth', 'McCarthy', 'Minsky', 'Shannon', 'Byron', 'Nakamoto',
  'Okafor', 'Santos', 'Nguyen', 'Kumar', 'Rossi', 'Haddad', 'Ivanova', 'Kim',
  'Silva', 'Mensah', 'Tanaka',
];

// Job titles grouped by department so a row's title reads plausibly.
const JOB_TITLES: Record<(typeof DEPARTMENTS)[number], string[]> = {
  finance: ['Financial Analyst', 'Accountant', 'Controller', 'Finance Manager', 'FP&A Lead'],
  engineering: ['Software Engineer', 'Senior Engineer', 'Staff Engineer', 'Principal Engineer', 'Engineering Manager'],
  hr: ['Recruiter', 'HR Generalist', 'People Partner', 'HR Manager', 'Talent Lead'],
  it: ['IT Support', 'Systems Administrator', 'DevOps Engineer', 'IT Manager', 'Security Analyst'],
  marketing: ['Marketing Associate', 'Content Strategist', 'Growth Manager', 'Brand Lead', 'SEO Specialist'],
  sales: ['Sales Development Rep', 'Account Executive', 'Account Manager', 'Sales Manager', 'Regional Director'],
};

const TOTAL = Number(process.argv[2] ?? process.env.SEED_COUNT ?? 10_000);
const CHUNK_SIZE = 1_000;

const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

/** Salary between $45k and $260k, rounded to the nearest $1k. */
const randomSalary = (): number => Math.round((45_000 + Math.random() * 215_000) / 1_000) * 1_000;

function makeEmployee() {
  const department = pick(DEPARTMENTS);
  return {
    first_name: pick(FIRST_NAMES),
    last_name: pick(LAST_NAMES),
    department,
    country: pick(COUNTRIES),
    salary: randomSalary(),
    job_title: pick(JOB_TITLES[department]),
  };
}

async function main() {
  if (!Number.isInteger(TOTAL) || TOTAL < 0) {
    throw new Error(`Invalid seed count: ${process.argv[2] ?? process.env.SEED_COUNT}`);
  }

  console.log(`Erasing existing employees…`);
  const { count: deleted } = await prisma.employee.deleteMany();
  console.log(`Deleted ${deleted} row(s).`);

  console.log(`Seeding ${TOTAL.toLocaleString()} employees…`);
  let inserted = 0;
  for (let start = 0; start < TOTAL; start += CHUNK_SIZE) {
    const size = Math.min(CHUNK_SIZE, TOTAL - start);
    const data = Array.from({ length: size }, makeEmployee);
    const { count } = await prisma.employee.createMany({ data });
    inserted += count;
    process.stdout.write(`\r  ${inserted.toLocaleString()} / ${TOTAL.toLocaleString()}`);
  }
  process.stdout.write('\n');

  const total = await prisma.employee.count();
  console.log(`Done. Employee table now holds ${total.toLocaleString()} row(s).`);
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
