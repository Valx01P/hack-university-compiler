#!/bin/sh
# Prints the assembly the sandbox's own g++ 15.2 makes for one C++ file, at
# -O2 with Intel syntax, as C++23 (pass other flags after the file, like -O0
# or -std=c++17).
# Usage: scripts/cpp-asm.sh file.cpp [extra g++ flags]
# Only compiles, inside a throwaway folder in the hu-piston container.
f="$1"; shift
[ -f "$f" ] || { echo "usage: $0 file.cpp [flags]" >&2; exit 2; }
# One at a time: this build runs beside the verifiers' runs, outside their
# count, and an -O2 build takes up to 400 MB of the sandbox's 2 GB.
lock="${TMPDIR:-/tmp}/hu-cpp-asm.lock"
until mkdir "$lock" 2>/dev/null; do
  # a lock older than two minutes was left by a run that died
  [ -n "$(find "$lock" -maxdepth 0 -mmin +2 2>/dev/null)" ] && rmdir "$lock" 2>/dev/null
  sleep 1
done
trap 'rmdir "$lock" 2>/dev/null' EXIT INT TERM
docker exec -i hu-piston sh -c 'd=$(mktemp -d) && cat > "$d/x.cpp" && cd "$d" && /piston/packages/gcc/10.2.0/hu-gcc15/bin/g++ -std=c++23 -O2 -S -masm=intel -fno-asynchronous-unwind-tables -fno-exceptions -o - x.cpp '"$*"' | grep -v -E "^\s*\.(file|ident|section|text|globl|type|size|p2align|align|cfi_|section)" ; rm -rf "$d"' < "$f"
