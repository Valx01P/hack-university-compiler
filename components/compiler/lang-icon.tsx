import { Server } from "lucide-react";
import {
  siCplusplus,
  siDocker,
  siExpress,
  siFastapi,
  siGit,
  siGnubash,
  siGo,
  siHtml5,
  siJavascript,
  siNextdotjs,
  siPostgresql,
  siPython,
  siReact,
  siSpringboot,
  siTypescript,
} from "simple-icons";
import { getCourseEntry } from "@/lib/courses";

// Java's steaming coffee cup. simple-icons dropped Java's mark at Oracle's
// request, so this one-color path comes from Devicon's java-plain icon
// (github.com/devicons/devicon, MIT License, Copyright (c) 2015 konpa).
const JAVA_CUP = {
  viewBox: "0 0 128 128",
  path: "M47.617 98.12c-19.192 5.362 11.677 16.439 36.115 5.969-4.003-1.556-6.874-3.351-6.874-3.351-10.897 2.06-15.952 2.222-25.844 1.092-8.164-.935-3.397-3.71-3.397-3.71zm33.189-10.46c-14.444 2.779-22.787 2.69-33.354 1.6-8.171-.845-2.822-4.805-2.822-4.805-21.137 7.016 11.767 14.977 41.309 6.336-3.14-1.106-5.133-3.131-5.133-3.131zm11.319-60.575c.001 0-42.731 10.669-22.323 34.187 6.024 6.935-1.58 13.17-1.58 13.17s15.289-7.891 8.269-17.777c-6.559-9.215-11.587-13.793 15.634-29.58zm9.998 81.144s3.529 2.91-3.888 5.159c-14.102 4.272-58.706 5.56-71.095.171-4.45-1.938 3.899-4.625 6.526-5.192 2.739-.593 4.303-.485 4.303-.485-4.952-3.487-32.013 6.85-13.742 9.815 49.821 8.076 90.817-3.637 77.896-9.468zM85 77.896c2.395-1.634 5.703-3.053 5.703-3.053s-9.424 1.685-18.813 2.474c-11.494.964-23.823 1.154-30.012.326-14.652-1.959 8.033-7.348 8.033-7.348s-8.812-.596-19.644 4.644C17.455 81.134 61.958 83.958 85 77.896zm5.609 15.145c-.108.29-.468.616-.468.616 31.273-8.221 19.775-28.979 4.822-23.725-1.312.464-2 1.543-2 1.543s.829-.334 2.678-.72c7.559-1.575 18.389 10.119-5.032 22.286zM64.181 70.069c-4.614-10.429-20.26-19.553.007-35.559C89.459 14.563 76.492 1.587 76.492 1.587c5.23 20.608-18.451 26.833-26.999 39.667-5.821 8.745 2.857 18.142 14.688 28.815zm27.274 51.748c-19.187 3.612-42.854 3.191-56.887.874 0 0 2.874 2.38 17.646 3.331 22.476 1.437 57-.8 57.816-11.436.001 0-1.57 4.032-18.575 7.231z",
};

// Math's own mark, since a subject has no brand: a bold sum sign, one filled
// shape on the same 24 by 24 grid, its strokes as heavy as the brand marks'
// at the sizes they're drawn (size-4 in Learn's icons).
const MATH_SIGMA = {
  path: "M3.5 2h17v3.8h-10.17l5.27 6.2-5.27 6.2H20.5V22h-17v-1.65L10.6 12 3.5 3.65z",
};

// Data Structures' own mark, a subject with no brand like Math: a node over
// its two children, one filled shape on the 24 by 24 grid, as heavy as the
// sum sign.
const DATA_TREE = {
  path: "M8.5 2h7v6.5H13V11h6v5h2.5v6h-7v-6H17v-3H7v3h2.5v6h-7v-6H5v-5h6V8.5H8.5z",
};

// The other subjects with no brand, each one filled shape on the same grid
// and as heavy as the sum sign: bars being sorted for Algorithms, a check
// for Testing, a chip for How Computers Work, an up and a down arrow for
// The Internet, three linked machines for Networks, and stacked tiers for
// System Design.
const ALGO_BARS = {
  path: "M2.5 22v-9h4v9zM7.5 22V2h4v20zM12.5 22V9h4v13zM17.5 22V5h4v17z",
};
const TEST_CHECK = {
  path: "M2.5 12.6l3.2-3.2 4.1 4.1L18.3 5l3.2 3.2L9.8 19.9z",
};
const OS_CHIP = {
  path: "M8 2h3v3h2V2h3v3h3v3h3v3h-3v2h3v3h-3v3h-3v3h-3v-3h-2v3H8v-3H5v-3H2v-3h3v-2H2V8h3V5h3zM9 9v6h6V9z",
};
const NET_ARROWS = {
  path: "M7 2l5 6H9v8H5V8H2zM17 22l-5-6h3V8h4v8h3z",
};
const NET_LAN = {
  path: "M9 2h6v5.5h-2V10h7.5v5H22v7h-5.5v-7H18v-2.5h-5V15h1.75v7h-5.5v-7H11v-2.5H6V15h1.5v7H2v-7h1.5v-5H11V7.5H9z",
};
const SYS_STACK = {
  path: "M2.5 2h19v5.5h-19zM2.5 9.25h19v5.5h-19zM2.5 16.5h19V22h-19z",
};

// Intro to Computer Science, the course to start from: a graduation cap,
// Material Icons' "school" (github.com/google/material-design-icons, Apache
// License 2.0).
const CS_CAP = {
  path: "M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3 1 9l11 6 9-4.91V17h2V9L12 3z",
};

// AWS's mark isn't in simple-icons (dropped at Amazon's request), so its
// course gets a plain cloud: Material Icons' "cloud" (github.com/google/
// material-design-icons, Apache License 2.0).
const CLOUD_MARK = {
  path: "M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z",
};

// Monochrome brand glyphs (rendered in currentColor) for the compiler rail
// and the Learn icon rows, by each course's `icon` in content/courses.json.
const ICONS: Record<string, { path: string; viewBox?: string }> = {
  siPython,
  siJavascript,
  siTypescript,
  siCplusplus,
  javaCup: JAVA_CUP,
  siGo,
  siPostgresql,
  siGnubash,
  siHtml5,
  siReact,
  siNextdotjs,
  siExpress,
  siFastapi,
  siSpringboot,
  siGit,
  mathSigma: MATH_SIGMA,
  csCap: CS_CAP,
  dataTree: DATA_TREE,
  algoBars: ALGO_BARS,
  testCheck: TEST_CHECK,
  osChip: OS_CHIP,
  netArrows: NET_ARROWS,
  netLan: NET_LAN,
  sysStack: SYS_STACK,
  siDocker,
  cloudMark: CLOUD_MARK,
};

export function LangIcon({
  slug,
  className = "size-5",
}: {
  slug: string;
  className?: string;
}) {
  const course = getCourseEntry(slug);
  const icon = course ? ICONS[course.icon] : undefined;
  if (!icon) return null;
  if (course?.badge === "server") {
    // A course with no mark of its own (Go APIs uses the standard library):
    // its language's glyph drawn smaller at the top, and a server in the
    // corner below it.
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d={icon.path} transform="translate(0 -2.4) scale(0.82)" />
        <Server x={12} y={12} size={12} strokeWidth={2.75} aria-hidden />
      </svg>
    );
  }
  return (
    <svg
      viewBox={icon.viewBox ?? "0 0 24 24"}
      className={className}
      fill="currentColor"
      aria-hidden
    >
      <path d={icon.path} />
    </svg>
  );
}
