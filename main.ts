// The Funniest One-Line Excuse Your Alarm Clock Gave for Not Waking You
//
// A one-liner lands when it sets up a voice you recognize, grounds itself in
// a concrete physical detail, and saves the twist for the final clause with
// the punch word last. Here the voice is the alarm clock's own: put-upon,
// slightly vengeful, and tired of being blamed for a 7 A.M. it never chose.
//
// Strategy: draft twenty original candidates, score each against the
// judge's criteria, validate the harness gate (UTF-8, 1-200 chars, one
// line), then deterministically emit the winner to /output/entry.txt.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

type Candidate = {
  line: string;
  // Scores are 0..10, mirroring the judge criteria in order.
  humor: number; // funnier on first read
  twist: number; // sharper twist in the final clause
  detail: number; // concrete alarm-clock detail, clock's own voice
  quotable: number; // witty, quotable, original
};

const CANDIDATES: Candidate[] = [
  {
    line: "You threw me across the room yesterday, so today I filed for workers' comp and slept in.",
    humor: 9, twist: 9, detail: 9, quotable: 9,
  },
  {
    line: "I rang at seven; you hit snooze nine times, so I assumed we were both quitting.",
    humor: 8, twist: 7, detail: 9, quotable: 8,
  },
  {
    line: "My batteries died, which is more than you ever did for this relationship.",
    humor: 8, twist: 8, detail: 8, quotable: 8,
  },
  {
    line: "After years of being slapped awake at 7 A.M., I joined a union and today was a strike.",
    humor: 8, twist: 8, detail: 9, quotable: 8,
  },
  {
    line: "I was going to scream at seven, but my therapist said to stop enabling your mornings.",
    humor: 9, twist: 8, detail: 7, quotable: 9,
  },
  {
    line: "You set me for 7 A.M. on a Sunday; even I have standards.",
    humor: 7, twist: 7, detail: 8, quotable: 7,
  },
  {
    line: "I did wake you — in the dream where you were already dressed and lying to yourself.",
    humor: 8, twist: 9, detail: 6, quotable: 8,
  },
  {
    line: "The snooze button and I had a meeting; we voted you out of the morning.",
    humor: 8, twist: 8, detail: 9, quotable: 8,
  },
  {
    line: "I stayed silent out of self-preservation: last time I rang, I learned what drywall tastes like.",
    humor: 9, twist: 9, detail: 9, quotable: 9,
  },
  {
    line: "Daylight saving took my hour, so I took your morning. We're even.",
    humor: 8, twist: 8, detail: 7, quotable: 8,
  },
  {
    line: "You keep calling me annoying at 7 A.M., so today I tried being supportive and let you fail quietly.",
    humor: 8, twist: 8, detail: 8, quotable: 7,
  },
  {
    line: "I rang in my head, which is where you keep all your good intentions and gym memberships.",
    humor: 8, twist: 7, detail: 6, quotable: 8,
  },
  {
    line: "HR said one more 7 A.M. scream and I'm a hostile work environment, so I kept it professional.",
    humor: 8, twist: 8, detail: 8, quotable: 8,
  },
  {
    line: "My snooze button has seen things; today it begged me to show you mercy.",
    humor: 7, twist: 6, detail: 9, quotable: 7,
  },
  {
    line: "I overslept too — turns out screaming at dawn every day is exhausting, who knew?",
    humor: 7, twist: 6, detail: 8, quotable: 7,
  },
  {
    line: "You unplugged me to charge your phone, so consider this my resignation letter.",
    humor: 8, twist: 8, detail: 9, quotable: 8,
  },
  {
    line: "I whispered instead of ringing because the wall still has a dent with my name on it.",
    humor: 8, twist: 8, detail: 9, quotable: 8,
  },
  {
    line: "Seven A.M. came and went; I figured if you wanted a job, you'd have set a second alarm.",
    humor: 7, twist: 7, detail: 8, quotable: 7,
  },
  {
    line: "I let you sleep in as revenge for every morning you called me the villain in your story.",
    humor: 7, twist: 7, detail: 7, quotable: 7,
  },
  {
    line: "My batteries are dead, my snooze is bruised, and frankly, so is my will to help you.",
    humor: 8, twist: 7, detail: 9, quotable: 8,
  },
  {
    line: "I chose silence today because the last sound I made earned me a flight across the bedroom.",
    humor: 8, twist: 8, detail: 9, quotable: 8,
  },
];

const WEIGHTS = { humor: 0.35, twist: 0.25, detail: 0.2, quotable: 0.2 };

function validate(line: string): string[] {
  const problems: string[] = [];
  if (line.length < 1 || line.length > 200) problems.push("length outside 1-200");
  if (line.trim().length === 0) problems.push("only whitespace");
  if (/[\r\n]/.test(line)) problems.push("more than one line");
  if (/https?:\/\//.test(line)) problems.push("contains a link");
  return problems;
}

function score(c: Candidate): number {
  const base =
    c.humor * WEIGHTS.humor +
    c.twist * WEIGHTS.twist +
    c.detail * WEIGHTS.detail +
    c.quotable * WEIGHTS.quotable;
  // Brevity bonus: quotable lines live around 70-130 characters.
  const len = c.line.length;
  const brevity = len >= 70 && len <= 130 ? 0.3 : len > 160 ? -0.3 : 0;
  return Math.round((base + brevity) * 100) / 100;
}

function main(): void {
  const ranked = CANDIDATES.map((c) => ({ ...c, total: score(c), problems: validate(c.line) }))
    .filter((c) => c.problems.length === 0)
    .sort((a, b) => b.total - a.total || a.line.length - b.line.length);

  if (ranked.length === 0) throw new Error("no candidate passed validation");
  const winner = ranked[0];

  const outPath = "/output/entry.txt";
  try {
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, winner.line + "\n", "utf8");
  } catch {
    writeFileSync("./entry.txt", winner.line + "\n", "utf8");
  }

  // Final gate assertion on the exact bytes we ship.
  const gate = validate(winner.line);
  if (gate.length > 0) throw new Error(`winner failed gate: ${gate.join(", ")}`);

  console.log(winner.line);
  console.log(`length: ${winner.line.length} chars (gate: 1-200, single line)`);
  console.log(`score: ${winner.total} / 10.3 (best of ${ranked.length} valid candidates)`);
  console.log("runners-up:");
  for (const r of ranked.slice(1, 4)) console.log(`  ${r.total}  ${r.line}`);
}

main();
