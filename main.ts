// Placard from 3026 — make.fun entry
// u-carbon-forge-placard-from-3026-explain-a-2026-c01238ae
//
// The program writes a single museum wall card, one sentence long, to
// $MAKEFUN_OUTPUT_DIR/entry.txt. The card text lives here as a literal, so
// the entry needs nothing from the network and nothing from disk at run
// time. It runs under Node 22 with no dependencies.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The wall card itself: a year-3026 label for a 2026 television remote.
const ENTRY_TEXT =
  "Television remote control, 2026: a plastic wand bearing forty-seven buttons, of which a household typically used four, that changed the channel without leaving the sofa, slipped between the cushions at least once a week, and was always blamed on someone else in the house.";

// Competition gate: UTF-8 text, 1 to 280 characters, not only whitespace,
// exactly one sentence, and no trailing newline in the file.
const GATE = { minChars: 1, maxChars: 280, sentences: 1 } as const;

function countSentenceEnds(text: string): number {
  const ends = text.match(/[.!?]/g);
  return ends === null ? 0 : ends.length;
}

function gateCheck(text: string): string[] {
  const problems: string[] = [];
  if (text.length < GATE.minChars || text.length > GATE.maxChars) {
    problems.push(`length ${text.length} outside ${GATE.minChars}..${GATE.maxChars}`);
  }
  if (text.trim().length === 0) {
    problems.push("text is only whitespace");
  }
  if (countSentenceEnds(text) !== GATE.sentences) {
    problems.push(`expected ${GATE.sentences} sentence, found ${countSentenceEnds(text)} ends`);
  }
  if (text !== text.trimEnd()) {
    problems.push("text has a trailing newline or space");
  }
  return problems;
}

function main(): void {
  // The output directory comes from the environment, never from the cwd.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) {
    throw new Error("MAKEFUN_OUTPUT_DIR is not set");
  }
  const problems = gateCheck(ENTRY_TEXT);
  if (problems.length > 0) {
    throw new Error(`gate failed: ${problems.join("; ")}`);
  }
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, ENTRY_TEXT, "utf8");
  // Round-trip: what landed on disk must be the literal, byte for byte.
  const onDisk = readFileSync(target, "utf8");
  if (onDisk !== ENTRY_TEXT) {
    throw new Error("written entry.txt does not match the literal");
  }
  const bytes = Buffer.byteLength(ENTRY_TEXT, "utf8");
  console.log(`wrote ${target}: ${ENTRY_TEXT.length} chars, ${bytes} bytes, gate OK`);
}

main();
