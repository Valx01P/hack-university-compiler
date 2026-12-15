#!/usr/bin/env node
// Installs the compiler's language runtimes into the local Piston sandbox
// (see docker-compose.yml). Packages persist in the piston-packages volume, so
// this only needs to run once. Safe to re-run: installed packages are skipped.
//
//   npm run piston:install                  # every language
//   npm run piston:install -- python java   # just these (language ids or package names)
//   npm run piston:install -- --remove cpp  # uninstall these (npm run remove does this)
//   npm run piston:status                   # what's installed
//
// After the runtimes it adds the libraries data structures and algorithms
// practice reaches for (see EXTRAS), also safe to re-run.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createWriteStream, readFileSync, rmSync } from "node:fs";
import http from "node:http";
import https from "node:https";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const PISTON_URL = (process.env.PISTON_URL ?? "http://127.0.0.1:2000/api/v2").replace(/\/+$/, "");

// Language id -> Piston runtime + the package that provides it. Shared with the
// app (lib/piston.ts) so the two can never drift.
const RUNTIMES = JSON.parse(
  readFileSync(new URL("../lib/runtimes.json", import.meta.url), "utf8")
);

const args = process.argv.slice(2);
const listOnly = args.includes("--list");
const removing = args.includes("--remove");
const wanted = args.filter((a) => !a.startsWith("--"));

// node:http instead of fetch on purpose: a package install holds the request
// open until the whole toolchain is downloaded, which can outlast fetch's
// built-in 5 minute header timeout on big packages (gcc is about 2.8 GB).
function api(path, body, method = body ? "POST" : "GET") {
  const url = new URL(`${PISTON_URL}${path}`);
  const payload = body ? JSON.stringify(body) : undefined;
  return new Promise((resolve, reject) => {
    const req = (url.protocol === "https:" ? https : http).request(
      url,
      {
        method,
        headers: payload
          ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) }
          : {},
      },
      (res) => {
        let raw = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => (raw += chunk));
        res.on("end", () => {
          let data = null;
          try {
            data = JSON.parse(raw);
          } catch {
            /* non-JSON error body */
          }
          if (res.statusCode >= 200 && res.statusCode < 300) resolve(data);
          else reject(new Error(data?.message ?? `HTTP ${res.statusCode}`));
        });
      }
    );
    req.on("error", reject);
    req.end(payload);
  });
}

async function waitForPiston() {
  for (let i = 0; i < 30; i++) {
    try {
      return await api("/runtimes");
    } catch {
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  console.error(`Piston isn't reachable at ${PISTON_URL}.`);
  console.error("Start it first with: npm run piston:up");
  process.exit(1);
}

/** Numeric, dot-wise version compare (the package index isn't sorted). */
function compareVersions(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

function printStatus(runtimes) {
  for (const [id, { runtime }] of Object.entries(RUNTIMES)) {
    const rt = runtimes.find((r) => r.language === runtime);
    let status = rt ? `${rt.runtime ?? rt.language} ${rt.version}` : "not installed";
    // C++ builds with the GCC 15 added beside Piston's gcc package, when it's there.
    if (rt && id === "cpp") {
      try {
        const added = execFileSync("docker", ["exec", "hu-piston", "cat", `/piston/packages/gcc/${rt.version}/hu-gcc15/.hu-version`], { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
        status = `g++ ${added.split("-")[0]}, C++23 (beside ${status})`;
      } catch {
        /* not added, or docker isn't reachable */
      }
    }
    console.log(`  ${id.padEnd(11)} ${status}`);
  }
}

console.log(`Waiting for Piston at ${PISTON_URL} …`);
const runtimes = await waitForPiston();

if (listOnly) {
  printStatus(runtimes);
  process.exit(0);
}

// Resolve requested names (language ids like "cpp", or package names like
// "gcc") to the set of packages to install.
const allPackages = [...new Set(Object.values(RUNTIMES).map((r) => r.package))];
let packages = allPackages;
if (wanted.length) {
  packages = [];
  for (const name of wanted) {
    const pkg = RUNTIMES[name]?.package ?? (allPackages.includes(name) ? name : null);
    if (!pkg) {
      console.error(`Unknown language "${name}". Pick from: ${Object.keys(RUNTIMES).join(", ")}`);
      process.exit(1);
    }
    if (!packages.includes(pkg)) packages.push(pkg);
  }
}

// Uninstall: each named language's installed versions, extras and all
// (they live in the runtime's folder).
if (removing) {
  if (!wanted.length) {
    console.error("Name the languages to remove, like: npm run piston:install -- --remove cpp");
    process.exit(2);
  }
  let failedRemove = 0;
  for (const pkg of packages) {
    const versions = (await api("/packages")).filter((p) => p.language === pkg && p.installed);
    if (!versions.length) {
      console.log(`✓ ${pkg} wasn't installed`);
      continue;
    }
    for (const v of versions) {
      process.stdout.write(`→ removing ${pkg} ${v.language_version} … `);
      try {
        await api("/packages", { language: pkg, version: v.language_version }, "DELETE");
        console.log("done");
      } catch (err) {
        console.log("failed");
        console.error(`  ${err.message}`);
        failedRemove++;
      }
    }
  }
  console.log("\nInstalled runtimes:");
  printStatus(await api("/runtimes"));
  process.exit(failedRemove ? 1 : 0);
}

const index = await api("/packages");
let failed = 0;
for (const pkg of packages) {
  const versions = index.filter((p) => p.language === pkg);
  if (!versions.length) {
    console.warn(`  ⚠ no package found for ${pkg}`);
    failed++;
    continue;
  }
  const newest = versions.sort((a, b) => compareVersions(b.language_version, a.language_version))[0];
  if (newest.installed) {
    console.log(`✓ ${pkg} ${newest.language_version} (already installed)`);
    continue;
  }
  const started = Date.now();
  process.stdout.write(`→ installing ${pkg} ${newest.language_version} … `);
  try {
    await api("/packages", { language: pkg, version: newest.language_version });
    console.log(`done in ${Math.round((Date.now() - started) / 1000)}s`);
  } catch (err) {
    console.log("failed");
    console.error(`  ${err.message}`);
    failed++;
  }
}

// Beyond each standard library, the libraries people reach for in data
// structures and algorithms practice (LeetCode ships the same ones):
// sortedcontainers for Python, and priority queues, queues, and deques for
// JavaScript, which has no built-in heap. Pinned, and installed into the
// sandbox's own runtimes inside the container, so runs stay offline. Java's
// and Go's run scripts get small fixes too (see piston-extras/*/run), C and
// C++ link with -pthread, and C++ builds as C++23 with GCC 15
// (piston-extras/gcc/compile, and GCC15 below).
const CONTAINER = "hu-piston";
const EXTRAS_DIR = path.join(import.meta.dirname, "piston-extras");
// Replaces a runtime's run (or compile) script with ours from
// piston-extras/<pkg>/<script>.
const runScript = (pkg, dir, script = "run") => [
  ["cp", path.join(EXTRAS_DIR, pkg, script), `${CONTAINER}:${dir}/${script}`],
  ["exec", CONTAINER, "sh", "-c", `chown root:root ${dir}/${script} && chmod 755 ${dir}/${script}`],
];
// Piston's newest gcc package is 10.2, which has no C++23 and only part of
// C++20. So C++ gets GCC 15 beside it: xPack's build, which runs on this
// image's glibc 2.28 with the libc headers the image already has. It's pinned
// by version and checksum, downloaded once on this computer, and unpacked
// into the gcc package's own folder (so the sandbox sees it, and removing C++
// removes it). The compile script uses it when it's there.
const GCC15 = {
  version: "15.2.0-1",
  url: "https://github.com/xpack-dev-tools/gcc-xpack/releases/download/v15.2.0-1/xpack-gcc-15.2.0-1-linux-x64.tar.gz",
  sha256: "f6dcc3815299a23b2b4372223c4ca5f1b5a0543ed097d57eb67e0753b7c484e0",
  // Left out when unpacking: Fortran, Objective-C, the LTO dump tool, gdb,
  // the 32-bit libraries, and the manuals. About 290 MB stays.
  skip: ["*/f951", "*/cc1obj", "*/cc1objplus", "*/bin/lto-dump", "*/bin/gdb", "*/bin/gfortran", "*/lib32", "*/32", "*/share/doc", "*/share/man", "*/share/info"],
};
const inContainer = (...cmd) => execFileSync("docker", ["exec", CONTAINER, ...cmd], { stdio: ["ignore", "pipe", "pipe"] }).toString();
async function addGcc15(dir) {
  const home = `${dir}/hu-gcc15`;
  try {
    if (inContainer("cat", `${home}/.hu-version`).trim() === GCC15.version) return;
  } catch {
    /* not there yet */
  }
  process.stdout.write(`GCC 15 for C++23 (172 MB) … `);
  const file = path.join(os.tmpdir(), `hu-gcc-${GCC15.version}-${process.pid}.tar.gz`);
  try {
    const res = await fetch(GCC15.url);
    if (!res.ok || !res.body) throw new Error(`couldn't download GCC 15 (HTTP ${res.status})`);
    const hash = createHash("sha256");
    await pipeline(
      Readable.fromWeb(res.body),
      async function* (chunks) {
        for await (const chunk of chunks) {
          hash.update(chunk);
          yield chunk;
        }
      },
      createWriteStream(file)
    );
    if (hash.digest("hex") !== GCC15.sha256) throw new Error("the GCC 15 download doesn't match its checksum");
    execFileSync("docker", ["cp", file, `${CONTAINER}:${dir}/hu-gcc15.tar.gz`], { stdio: ["ignore", "ignore", "pipe"] });
    inContainer(
      "sh", "-c",
      `cd ${dir} && rm -rf hu-gcc15 && mkdir hu-gcc15 && ` +
        `tar xzf hu-gcc15.tar.gz -C hu-gcc15 --strip-components=1 ${GCC15.skip.map((s) => `--exclude='${s}'`).join(" ")} && ` +
        `rm hu-gcc15.tar.gz && chown -R root:root hu-gcc15 && hu-gcc15/bin/g++ --version > /dev/null && ` +
        `echo ${GCC15.version} > hu-gcc15/.hu-version`
    );
  } finally {
    rmSync(file, { force: true });
  }
}
// <bits/stdc++.h> is every standard header at once, and the app puts it over
// each code example that isn't a whole program (lib/snippet-harness.mjs), so
// it's parsed on every Run of one: 3.3 seconds and 380 MB as C++23. Parsed
// once here into a precompiled header (158 MB), an example builds in 1.9
// seconds and 300 MB. g++ uses it only for a build with these exact flags,
// the compile script's defaults, and reads the header itself for any other
// (a first line of -O2 or another standard).
const PCH_FLAGS = "-std=c++23 -pthread";
function addPch(dir) {
  const home = `${dir}/hu-gcc15`;
  const stamp = `${GCC15.version} ${PCH_FLAGS}`;
  // The header itself sits beside its precompiled copy, passing on to the
  // real one: g++ takes a precompiled header only as a file's first include,
  // and a second "#include <bits/stdc++.h>" (a hidden harness has one, and
  // the snippet wrapper adds one) finds this folder first and needs a header
  // to read there, or it stops with "No such file or directory".
  const passOn = () =>
    inContainer("sh", "-c", `cd ${home}/hu-pch/bits && [ -f stdc++.h ] || { printf '#include_next <bits/stdc++.h>\n' > stdc++.h && chown root:root stdc++.h; }`);
  try {
    if (inContainer("cat", `${home}/hu-pch/.hu-pch`).trim() === stamp) return passOn();
  } catch {
    /* not there yet */
  }
  const header = `include/c++/${GCC15.version.split("-")[0]}/x86_64-pc-linux-gnu/bits/stdc++.h`;
  inContainer(
    "sh", "-c",
    `cd ${home} && rm -rf hu-pch && mkdir -p hu-pch/bits && ` +
      `env -u LD_LIBRARY_PATH bin/g++ ${PCH_FLAGS} -x c++-header ${header} -o hu-pch/bits/stdc++.h.gch && ` +
      `chown -R root:root hu-pch && echo '${stamp}' > hu-pch/.hu-pch`
  );
  passOn();
}
// A step is docker's arguments, or a function to await.
const EXTRAS = {
  // C and C++ link with -pthread, so std::thread works, and C++ builds as
  // C++23 with GCC 15.
  gcc: (dir) => [() => addGcc15(dir), () => addPch(dir), ...runScript("gcc", dir, "compile")],
  // Records and the other Java 15 preview features, minus javac's notes.
  java: (dir) => runScript("java", dir),
  // Steadier under emulation.
  go: (dir) => runScript("go", dir),
  python: (dir) => [
    ["exec", CONTAINER, `${dir}/bin/python3`, "-m", "pip", "install", "--quiet", "--no-cache-dir", "--disable-pip-version-check", "--root-user-action=ignore", "sortedcontainers==2.4.0"],
  ],
  node: (dir) => [
    ["exec", CONTAINER, "sh", "-c", `cd ${dir} && PATH=$PWD/bin:$PATH npm install -g --prefix "$PWD" --no-fund --no-audit --loglevel=error @datastructures-js/priority-queue@6.4.0 @datastructures-js/heap@4.3.7 @datastructures-js/queue@4.3.0 @datastructures-js/deque@1.0.8`],
    // require() looks in <prefix>/lib/node for global packages.
    ["exec", CONTAINER, "ln", "-sfn", "node_modules", `${dir}/lib/node`],
    // import gets a resolve hook (for .mjs programs only, via the run script).
    ["cp", path.join(EXTRAS_DIR, "node", "hu-global-imports.mjs"), `${CONTAINER}:${dir}/lib/hu-global-imports.mjs`],
    ["cp", path.join(EXTRAS_DIR, "node", "hu-global-imports-hooks.mjs"), `${CONTAINER}:${dir}/lib/hu-global-imports-hooks.mjs`],
    ["cp", path.join(EXTRAS_DIR, "node", "run"), `${CONTAINER}:${dir}/run`],
    ["exec", CONTAINER, "sh", "-c", `chown root:root ${dir}/run ${dir}/lib/hu-global-imports*.mjs && chmod 755 ${dir}/run && chmod 644 ${dir}/lib/hu-global-imports*.mjs`],
  ],
};

const installed = await api("/runtimes");
for (const [pkg, steps] of Object.entries(EXTRAS)) {
  if (!packages.includes(pkg)) continue;
  const rt = installed.find((r) => (r.runtime ?? r.language) === pkg);
  if (!rt) continue;
  process.stdout.write(`→ adding ${pkg} extras … `);
  try {
    for (const step of steps(`/piston/packages/${pkg}/${rt.version}`)) {
      if (typeof step === "function") await step();
      else execFileSync("docker", step, { stdio: ["ignore", "ignore", "pipe"] });
    }
    console.log("done");
  } catch (err) {
    console.log("failed");
    console.error(`  ${String(err.stderr ?? err.message).trim().split("\n").pop()}`);
    console.error(`  (needs docker and the ${CONTAINER} container from npm run piston:up)`);
    failed++;
  }
}

console.log("\nInstalled runtimes:");
printStatus(await api("/runtimes"));
if (failed) process.exit(1);
