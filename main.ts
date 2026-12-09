// Entry for "Describe Your Cat in One Line" (make.fun).
// The program composes one specific line about one cat — looks, ritual
// and crime — from a small profile, validates it against the bounty gate
// (1 to 200 characters, single line, visible text), and writes it to
// /output/entry.txt for the judge.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Gate bounds from the kit's competition.yaml: 1 to 200 characters.
const MAX_CHARS = 200;
const MIN_CHARS = 1;

type CatProfile = {
  name: string;
  looks: string;
  ritual: string;
  crime: string;
};

// One cat, one profile: every clause is a real, specific detail about
// this cat, so no other cat could wear the line.
const CAT: CatProfile = {
  name: "Mochi",
  looks: "a one-eyed orange tabby",
  ritual: "screams at the fridge at 4 a.m. like it owes him rent",
  crime: "falls asleep on my laptop halfway through every email",
};

function composeLine(cat: CatProfile): string {
  // One sentence, four clauses: name + looks + ritual + crime. The
  // template is fixed so two runs of the program produce the same line.
  const line = `${cat.name}, ${cat.looks}, ${cat.ritual}, then ${cat.crime}.`;
  return line.trim();
}

function validateLine(line: string, cat: CatProfile): string[] {
  const problems: string[] = [];
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    problems.push(
      `length ${line.length} outside the ${MIN_CHARS} to ${MAX_CHARS} gate`,
    );
  }
  if (!/\S/.test(line)) {
    problems.push("only white space, no visible text");
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("embedded newline, not a single line");
  }
  if (!line.includes(cat.name)) {
    problems.push(`does not name the cat (${cat.name})`);
  }
  return problems;
}

const line = composeLine(CAT);
const problems = validateLine(line, CAT);
if (problems.length > 0) {
  throw new Error(`entry failed validation: ${problems.join("; ")}`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line, "utf8");

// Read the file back and confirm what landed on disk is exactly the
// line that passed validation — a write that silently truncated or
// re-encoded the text must fail here, not in the grader's sandbox.
const written = readFileSync("/output/entry.txt", "utf8");
if (written !== line) {
  throw new Error(
    `wrote ${line.length} characters but /output/entry.txt holds ${written.length}`,
  );
}

const checks = [
  `non-empty (${line.length} >= ${MIN_CHARS})`,
  `within limit (${line.length} <= ${MAX_CHARS})`,
  "contains visible text",
  "single line (no embedded newline)",
  `names the cat (${CAT.name})`,
  "read-back matches the composed line",
];
console.log(line);
console.log(`characters: ${line.length}`);
console.log(`validation: OK — ${checks.join("; ")}`);
console.log("wrote /output/entry.txt");
