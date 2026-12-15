#!/usr/bin/env node
// Runs one C++ file in the sandbox the way the app and the verifiers do
// (g++ 15.2, C++23 at -O0, or the flags on the file's first line), and prints
// what came back. Handy while writing C++ content: an example's output is
// what this prints, copied, never typed by hand. It takes its turn with the
// verifiers' runs, so many can run at once without starving the sandbox.
//
//   node scripts/try-cpp.mjs main.cpp
//   node scripts/try-cpp.mjs main.cpp --stdin input.txt
//   echo "5 7" | node scripts/try-cpp.mjs main.cpp --stdin -
//   node scripts/try-cpp.mjs main.cpp --json        # the raw result
import { readFileSync } from "node:fs";

// Always a real run here, never a remembered one: this is for seeing what a
// program does now, and for running it twice to see if it changes.
process.env.VERIFY_CACHE = "0";
const { run } = await import("./lib/verify-kit.mjs");

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i < 0) return null;
  const value = args[i + 1];
  args.splice(i, 2);
  return value;
};
const stdinFile = flag("--stdin");
const json = args.includes("--json");
const file = args.find((a) => !a.startsWith("--"));
if (!file) {
  console.error("usage: node scripts/try-cpp.mjs file.cpp [--stdin file|-] [--json]");
  process.exit(2);
}

const stdin = stdinFile ? readFileSync(stdinFile === "-" ? 0 : stdinFile, "utf8") : "";
const r = await run("cpp", readFileSync(file, "utf8"), stdin);
if (json) {
  console.log(JSON.stringify(r, null, 2));
} else if (r.compileError) {
  console.log(`[does not compile]\n${r.compileError}`);
} else {
  process.stdout.write(r.stdout);
  if (r.stdout && !r.stdout.endsWith("\n")) process.stdout.write("\n");
  if (r.stderr) console.log(`[stderr]\n${r.stderr.trimEnd()}`);
  if (r.code !== 0) console.log(`[exit ${r.code ?? r.status}]`);
}
process.exit(r.compileError || r.code !== 0 ? 1 : 0);
