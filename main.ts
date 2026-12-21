import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE: string =
  "Sorry I'm late: the reindeer unionized, the sleigh GPS chose a chimney with no parking, and your gift insisted on being wrapped twice.";
const MAX: number = 160;

function fail(reason: string): never {
  throw new Error(`invalid entry: ${reason}`);
}

function countOccurrences(haystack: string, needle: string): number {
  let count = 0;
  let at = haystack.indexOf(needle);
  while (at !== -1) {
    count += 1;
    at = haystack.indexOf(needle, at + needle.length);
  }
  return count;
}

function validate(line: string): void {
  if (line.length === 0) fail("empty");
  if (line.length > MAX) fail(`too long (${line.length} > ${MAX})`);
  if (line.includes("\n") || line.includes("\r")) fail("must be a single line");
  if (line !== line.trim()) fail("leading or trailing whitespace");
  if (line.includes("  ")) fail("double space");
  for (const ch of line) {
    const code = ch.charCodeAt(0);
    if (code < 32 || code > 126) fail(`non-printable or non-ASCII: ${JSON.stringify(ch)}`);
  }
  if (!line.endsWith(".")) fail("must end with a period");
  if (countOccurrences(line, ".") !== 1) fail("exactly one sentence");
  if (/https?:|www\.|@/.test(line)) fail("links and handles are not allowed");

  const lower = line.toLowerCase();
  for (const topic of ["reindeer", "sleigh", "chimney", "gift"]) {
    if (!lower.includes(topic)) fail(`missing topic word: ${topic}`);
  }
  for (const stock of ["as an ai", "lorem ipsum", "sorry for the inconvenience"]) {
    if (lower.includes(stock)) fail(`banned stock phrase: ${stock}`);
  }

  // Structural checks specific to this excuse.
  if (!line.startsWith("Sorry I'm late:")) fail("must open with the apology");
  const beats = ["reindeer unionized", "sleigh GPS", "chimney with no parking", "wrapped twice"];
  let cursor = -1;
  for (const beat of beats) {
    const at = line.indexOf(beat);
    if (at <= cursor) fail(`beats out of order at: ${beat}`);
    cursor = at;
  }
  if (countOccurrences(line, ",") !== 2) fail("expected exactly two commas for the three-part pile-up");
  if (countOccurrences(line, ":") !== 1) fail("expected exactly one colon");
  if (!line.includes(", and your gift")) fail("final beat must be joined with ', and'");
  if (line.split(" ").length < 18) fail("excuse is too thin");
  if (!line.includes(" GPS ") || line.includes(" gps ")) fail("GPS must stay capitalised");
  if (countOccurrences(lower, " the ") !== 2) fail("expected exactly two ' the ' beats in the pile-up");
  if (!line.startsWith("Sorry I'm late:")) fail("must open with Santa's doorstep apology");
  if (!line.endsWith("wrapped twice.")) fail("must land on the double-wrapped gift");
}

validate(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) fail("MAKEFUN_OUTPUT_DIR is not set");
mkdirSync(outDir, { recursive: true });

const payload: string = LINE + "\n";
const entryPath = join(outDir, "entry.txt");
writeFileSync(entryPath, payload, "utf8");

const roundTrip = readFileSync(entryPath, "utf8");
if (roundTrip !== payload) fail("entry.txt round-trip mismatch");
if (!roundTrip.endsWith("\n") || roundTrip.endsWith("\n\n")) fail("exactly one trailing newline required");
if (roundTrip.slice(0, -1).includes("\n")) fail("entry.txt must hold a single line");

process.stdout.write(payload);
