/**
 * Design-rule checker — makes the closed sets in DESIGN.md real.
 *
 *   npm run check:design            scan src/, exit 1 on non-allowlisted hits
 *   node scripts/check-design-rules.mjs --self-test   run embedded fixtures
 *   node scripts/check-design-rules.mjs --list-allowlisted
 *
 * Exceptions live in scripts/design-rules-allowlist.json as explicit entries
 * ({file, rule, match, reason}) — a self-documenting grandfather register, not
 * a baseline count, so removing an old violation can never mask a new one.
 * Zero dependencies on purpose.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "src");
const ALLOWLIST_PATH = join(ROOT, "scripts", "design-rules-allowlist.json");

const EXTENSIONS = new Set([".tsx", ".ts", ".astro", ".css", ".mdx"]);

// Files that ARE the source of truth for a rule are exempt from it.
const TIMING_SOURCES = new Set(["src/lib/config/animation.ts", "src/styles/global.css"]);
const COLOR_SOURCES = new Set(["src/styles/global.css"]);

// Error messages name the fix, so an agent can repair a violation from the
// lint output alone. The legal values are read from their owners (the first
// @theme block in global.css), so a message cannot drift from the system.
const THEME = readFileSync(join(ROOT, "src/styles/global.css"), "utf8").match(
  /@theme\s*\{([\s\S]*?)\n\}/,
)[1];
const themeNames = (prefix) =>
  [...THEME.matchAll(new RegExp(`--${prefix}-([a-z0-9-]+):`, "g"))].map((m) => m[1]);
const COLOR_ROLES = themeNames("color").filter((name) => !name.endsWith("-hover"));
const TEXT_SCALE = themeNames("text").map((name) => `text-${name}`);

// Specimens draw arbitrary geometry to show it — a figure demonstrating a 6px
// step must be free to write one. Both directories are specimens-only
// (src/components/AGENTS.md); nothing in them ships to a real page. The pages
// that host them are NOT exempt: page layout answers to the grid.
const isSpecimen = (file) =>
  file.startsWith("src/components/design/") || file.startsWith("src/components/lab/");

// Third-party code copied in verbatim, skipped by every rule. The Stageshow kit
// (benjitaylor/skills, MIT) draws its own radii, shadows, z-layers and colors,
// and keeping it byte-for-byte lets an upstream update land as a clean diff.
// The house look is applied from outside, by the look file beside the kit;
// the demos that use the kit are still checked as specimens.
const VENDORED = "src/components/design/stageshow/kit/";

// THE closed sets — this block is the owner (DESIGN.md §0). The doc's
// tables describe these values for humans; when they disagree, these win.
// Extending a set is a design decision: change it here, then update the doc's
// prose in the same commit.
const Z_CLASSES = new Set(["-z-10", "z-0", "z-10", "z-20", "z-30", "z-40", "z-50"]);
const TEXT_ARBITRARY = new Set(["text-[0.625rem]", "text-[0.6875rem]", "text-[0.8125rem]"]);
const RADII = new Set(["rounded-[1px]", "rounded-[2px]", "rounded-none"]);

// The 8/16 grid (docs/prd-grid-alignment.md). Every spacing utility steps in
// half-cells: Tailwind's scale is 4px per step, so a legal step is even. The
// one exception is `-1` (4px), the quarter step, for inline gaps that would
// otherwise touch. `-px` is the hairline itself — `-mt-px` absorbs a rule.
// Longest first: `gap-x` must win over `gap`, `px` over `p`.
const SPACING_UTILITIES = "space-x|space-y|gap-x|gap-y|gap|px|py|pt|pr|pb|pl|p|mx|my|mt|mr|mb|ml|m";
const isGridStep = (n) => n === 0 || n === 1 || (Number.isInteger(n) && n % 2 === 0);

// An arbitrary value is legal at a whole half-cell, or one pixel either side of
// one: a box that absorbs the hairline it meets writes 7px for 8, 23px for 24
// ("absorb a hairline, don't excuse it", AGENTS.md). calc() and var() carry
// their own reasoning and are read by eye, not by regex.
function isGridArbitrary(raw) {
  if (/calc\(|var\(|%|vh|vw|ch|em\b/.test(raw)) return true;
  const m = raw.match(/^(-?[0-9.]+)(px|rem)?$/);
  if (!m) return false;
  const px = m[2] === "rem" ? Number(m[1]) * 16 : Number(m[1]);
  const off = Math.abs(px) % 8;
  return off === 0 || off === 1 || off === 7;
}

// Strip responsive/state prefixes: md:gap-8 → gap-8, group-hover:z-10 → z-10.
const stripVariants = (cls) => cls.slice(cls.lastIndexOf(":") + 1);

const RULES = [
  {
    id: "raw-color",
    message: `literal color — use a role utility (text-, bg-, border-) + ${COLOR_ROLES.join(" | ")}, each with a -hover variant where one exists; or color-mix() over those variables (DESIGN.md §3)`,
    test(line, file) {
      if (COLOR_SOURCES.has(file)) return [];
      if (/^\s*(\/\/|\*|\/\*|\{?\s*\/\*)/.test(line)) return []; // comments
      const hits = [];
      // Hex colors — but not in an SVG <mask> block (handled by maskDepth) and
      // not stroke-dasharray-like attribute noise.
      for (const m of line.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
        if (/(url\(|%23)/.test(line)) continue; // encoded data-URI SVG
        hits.push(m[0]);
      }
      for (const m of line.matchAll(/\b(?:rgb|hsl)a?\(/g)) {
        // Alpha-ramp exception: rgba(0,0,0,…) / rgb(0 0 0 / …) inside a mask
        // ramp or scrim is geometry, not color (DESIGN.md §3).
        const isBlackAlpha = /(?:rgb|rgba)\(\s*0[\s,]+0[\s,]+0/.test(line);
        if (isBlackAlpha && /mask|scrim|bg-black/i.test(line)) continue;
        hits.push(m[0]);
      }
      return hits;
    },
  },
  {
    id: "radius",
    message: `rounded corner — remove it or use rounded-none; ${[...RADII].filter((r) => r !== "rounded-none").join(" / ")} only as an optical correction (DESIGN.md §5)`,
    test(line) {
      const hits = [];
      // No trailing boundary assertion: `-[1px]` ends in `]`, which defeats
      // \b against a closing quote. Greedy alternation consumes the full
      // token, so a bare `rounded` match really is bare.
      for (const m of line.matchAll(/\brounded(?:-\[[^\]]+\]|-[a-z0-9]+)?/g)) {
        const cls = stripVariants(m[0]);
        if (cls === "rounded") {
          hits.push(cls);
          continue;
        }
        if (!RADII.has(cls)) hits.push(cls);
      }
      return hits;
    },
  },
  {
    id: "shadow",
    message:
      "shadow — remove it; show depth with a hairline (border border-border) or corner marks (CornerDiamond, Panel)",
    test(line, file) {
      if (file === "src/styles/global.css" && /--text-shadow/.test(line)) return [];
      const hits = [];
      for (const m of line.matchAll(/\b(?:drop-)?shadow-[a-z0-9[\]/]+/g)) hits.push(m[0]);
      if (/box-shadow\s*:/.test(line) && !/none/.test(line)) hits.push("box-shadow");
      return hits;
    },
  },
  {
    id: "icon-library",
    message: "icon library — icons are SVGs in public/ via InlineIcon (lucide is Stageshow-only)",
    test(line, file) {
      if (file.startsWith("src/components/design/stageshow/")) return [];
      return /from\s+["']lucide-react["']/.test(line) ? ["lucide-react"] : [];
    },
  },
  {
    id: "dark-variant",
    message: "dark: fires on the OS setting, not data-theme — use a per-theme variable",
    test(line) {
      const hits = [];
      for (const m of line.matchAll(/[\s"'`{]dark:[a-z-]/g)) hits.push(m[0].trim());
      return hits;
    },
  },
  {
    id: "z-index",
    message: "off-ladder z-index — the ladder is -10 0 10 20 30 40 50 (css: 2, 9998, 9999)",
    test(line, file) {
      const hits = [];
      for (const m of line.matchAll(/(?:^|[\s"'`])(-?z-(?:\[[^\]]+\]|\d+))/g)) {
        const cls = stripVariants(m[1]);
        if (!Z_CLASSES.has(cls)) hits.push(cls);
      }
      if (file.endsWith(".css")) {
        for (const m of line.matchAll(/z-index:\s*(-?\d+)/g)) {
          if (!["-10", "0", "2", "10", "20", "30", "40", "50", "9998", "9999"].includes(m[1]))
            hits.push(`z-index: ${m[1]}`);
        }
      }
      return hits;
    },
  },
  {
    id: "text-size",
    message: `off-scale text size — use ${TEXT_SCALE.join(", ")}, or a micro size: ${[...TEXT_ARBITRARY].join(", ")} (DESIGN.md §4)`,
    test(line) {
      const hits = [];
      for (const m of line.matchAll(/\btext-\[[^\]]+\]/g)) {
        const cls = stripVariants(m[0]);
        if (/text-\[#|text-\[var|text-\[color/.test(cls)) continue; // color, caught by raw-color
        if (!TEXT_ARBITRARY.has(cls)) hits.push(cls);
      }
      for (const m of line.matchAll(/\btext-(?:3|4|5|6|7|8|9)xl\b/g)) hits.push(m[0]);
      return hits;
    },
  },
  {
    id: "spacing",
    message:
      "off-grid spacing — use an even step: 2 (8px), 4 (16px), 6 (24px), 8 (32px), 12 (48px)…; 1 (4px) only between inline things; px for a hairline; arbitrary values only at a multiple of 8px or 1px off one (DESIGN.md §5)",
    test(line, file) {
      if (isSpecimen(file) || file.endsWith(".css")) return [];
      const hits = [];
      const pattern = new RegExp(
        `(?:^|[\\s"'\`{])(-?(?:${SPACING_UTILITIES})-(\\[[^\\]]+\\]|[0-9.]+|px))`,
        "g",
      );
      for (const m of line.matchAll(pattern)) {
        const cls = stripVariants(m[1]);
        if (cls.startsWith("space-x")) {
          hits.push(cls); // no space-x anywhere — the stack is vertical
          continue;
        }
        const value = m[2];
        if (value === "px") continue; // the hairline itself
        if (value.startsWith("[")) {
          if (!isGridArbitrary(value.slice(1, -1))) hits.push(cls);
          continue;
        }
        if (!isGridStep(Number(value))) hits.push(cls);
      }
      return hits;
    },
  },
  {
    id: "timing",
    message: "hand-written timing — use CSS_TRANSITIONS / the house 0.2s ease-out-cubic",
    test(line, file) {
      if (TIMING_SOURCES.has(file)) return [];
      const hits = [];
      for (const m of line.matchAll(/\bduration-\d+\b/g)) hits.push(m[0]);
      for (const m of line.matchAll(/cubic-bezier\([^)]*\)/g)) {
        // The house curve written out (Astro pages can't always import) is
        // legal when it matches exactly, as is a value interpolated from the
        // config (`cubic-bezier(${EASING…})` — that IS the source of truth).
        if (m[0].replace(/\s/g, "") === "cubic-bezier(0.215,0.61,0.355,1)") continue;
        if (m[0].includes("${")) continue;
        hits.push(m[0]);
      }
      return hits;
    },
  },
];

// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Content shape — enforces docs/content.md against src/lib/data/. Nothing on
// this site truncates, so length is layout: a long description inflates a
// whole card row; overlong bullets vanish below the modal's hidden-scrollbar
// fold; an empty description opens an empty modal.

const BANNED_VOICE = /\b(seamless(?:ly)?|robust|cutting[- ]edge|leverag\w*|passionate)\b/i;

function parseEntries(source) {
  // Top-level array entries only: split on brace depth, remember start lines.
  const entries = [];
  let depth = 0;
  let current = null;
  source.split("\n").forEach((line, i) => {
    for (const ch of line) {
      if (ch === "{") {
        depth += 1;
        if (depth === 1 && !current) current = { line: i + 1, text: "" };
      } else if (ch === "}") {
        depth -= 1;
        if (depth === 0 && current) {
          entries.push(current);
          current = null;
        }
      }
    }
    if (current) current.text += line + "\n";
  });
  return entries;
}

const field = (text, name) => text.match(new RegExp(`${name}:\\s*"([^"]*)"`))?.[1];
const bullets = (text) => {
  const seg = text.match(/longDescription:\s*\[([\s\S]*?)\]/)?.[1];
  return seg ? [...seg.matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];
};

function checkProjects(push) {
  const pFile = "src/lib/data/projects.ts";
  for (const e of parseEntries(readFileSync(join(ROOT, pFile), "utf8"))) {
    const id = field(e.text, "id");
    if (!id) continue; // brace noise (imports, type annotations), not a data entry
    const title = field(e.text, "title") ?? "";
    const desc = field(e.text, "description");
    const pts = bullets(e.text);
    const interactive = !/interactive:\s*false/.test(e.text);

    if (title.length > 16) push(pFile, e.line, id, `title ${title.length} chars (max 16)`);
    if (desc !== undefined && desc.length > 50)
      push(pFile, e.line, id, `description ${desc.length} chars (max 50)`);
    if (interactive && !(desc?.trim() || pts.length))
      push(
        pFile,
        e.line,
        id,
        "opens an empty modal: no description, no bullets, not interactive:false",
      );
    if (pts.length > 3) push(pFile, e.line, id, `${pts.length} bullets (max 3)`);
    for (const b of pts)
      if (b.length > 160) push(pFile, e.line, id, `bullet ${b.length} chars (max 160)`);
    const total = pts.reduce((n, b) => n + b.length, 0);
    if (total > 550)
      push(pFile, e.line, id, `bullets total ${total} chars — below the modal fold past ~550`);
    for (const s of [desc ?? "", ...pts]) {
      const bad = s.match(BANNED_VOICE);
      if (bad) push(pFile, e.line, id, `marketing register: "${bad[0]}"`);
    }
  }
}

function checkAwards(push) {
  const aFile = "src/lib/data/awards.ts";
  for (const e of parseEntries(readFileSync(join(ROOT, aFile), "utf8"))) {
    const id = field(e.text, "id");
    if (!id) continue;
    const title = field(e.text, "title") ?? "";
    const issuer = field(e.text, "issuer") ?? "";
    const desc = field(e.text, "description") ?? "";
    if (title.length > 32) push(aFile, e.line, id, `title ${title.length} chars (max 32)`);
    if (issuer.length > 28) push(aFile, e.line, id, `issuer ${issuer.length} chars (max 28)`);
    if (desc.length < 120 || desc.length > 170)
      push(
        aFile,
        e.line,
        id,
        `description ${desc.length} chars (band 120–170 so the row reads as a set)`,
      );
    const bad = desc.match(BANNED_VOICE);
    if (bad) push(aFile, e.line, id, `marketing register: "${bad[0]}"`);
  }
}

// Blog frontmatter, not src/lib/data — but the same rule applies, and more
// sharply: /blog draws every post in a 432 × 240 card with a fixed height and
// overflow-hidden. Measured at that width, a title fits two lines to 93 chars
// and an excerpt three lines to 171. Past either, the tag row is clipped and
// nothing on the page says so. The caps below keep a word's worth of margin.
function checkBlog(push) {
  const dir = join(ROOT, "src/content/blog");
  for (const slug of readdirSync(dir)) {
    const file = `src/content/blog/${slug}/index.mdx`;
    const path = join(ROOT, file);
    if (!statSync(path, { throwIfNoEntry: false })?.isFile()) continue;
    const matter = readFileSync(path, "utf8").split(/^---$/m)[1] ?? "";
    const line = 1;
    const title = field(matter, "title") ?? "";
    const excerpt = field(matter, "excerpt") ?? "";
    if (title.length > 80) push(file, line, slug, `title ${title.length} chars (max 80)`);
    if (excerpt.length > 165)
      push(file, line, slug, `excerpt ${excerpt.length} chars (max 165 — a 4th line clips)`);
    const bad = excerpt.match(BANNED_VOICE);
    if (bad) push(file, line, slug, `marketing register: "${bad[0]}"`);
  }
}

function checkContent() {
  const out = [];
  const push = (file, line, match, message) =>
    out.push({ file, line, rule: "content", match, message });
  checkProjects(push);
  checkAwards(push);
  checkBlog(push);
  return out;
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (EXTENSIONS.has(name.slice(name.lastIndexOf(".")))) yield path;
  }
}

function loadAllowlist() {
  try {
    return JSON.parse(readFileSync(ALLOWLIST_PATH, "utf8"));
  } catch {
    return [];
  }
}

function isAllowed(allowlist, file, rule, match) {
  return allowlist.some(
    (e) => e.file === file && e.rule === rule && (e.match === "*" || match.includes(e.match)),
  );
}

function scan() {
  const allowlist = loadAllowlist();
  const violations = [];
  const allowed = [];

  for (const path of walk(SRC)) {
    const file = relative(ROOT, path);
    if (file.startsWith(VENDORED)) continue;
    const lines = readFileSync(path, "utf8").split("\n");
    let inSvgMask = 0;

    lines.forEach((line, i) => {
      // Track SVG <mask> blocks: literal fills inside are alpha, not color.
      inSvgMask += (line.match(/<mask\b/g) || []).length;
      const isMasked = inSvgMask > 0;
      inSvgMask -= (line.match(/<\/mask>/g) || []).length;

      for (const rule of RULES) {
        for (const match of rule.test(line, file)) {
          if (rule.id === "raw-color" && isMasked) continue;
          const entry = { file, line: i + 1, rule: rule.id, match, message: rule.message };
          if (isAllowed(allowlist, file, rule.id, match)) allowed.push(entry);
          else violations.push(entry);
        }
      }
    });
  }

  for (const entry of checkContent()) {
    if (isAllowed(allowlist, entry.file, entry.rule, entry.match)) allowed.push(entry);
    else violations.push(entry);
  }

  return { violations, allowed, allowlist };
}

// ---------------------------------------------------------------------------

const FIXTURES = [
  // [rule, line, file, shouldFlag]
  ["raw-color", 'className="text-[#EBE5D8]"', "src/x.tsx", true],
  ["raw-color", "color: hsl(42 29% 92%);", "src/x.css", true],
  ["raw-color", "color: hsl(42 29% 92%);", "src/styles/global.css", false],
  ["raw-color", 'style="mask-image:linear-gradient(rgba(0,0,0,0.6))"', "src/x.astro", false],
  ["radius", 'className="rounded-md"', "src/x.tsx", true],
  ["radius", 'className="rounded-[1px]"', "src/x.tsx", false],
  ["shadow", 'className="shadow-lg"', "src/x.tsx", true],
  ["icon-library", 'import { X } from "lucide-react";', "src/x.tsx", true],
  [
    "icon-library",
    'import { X } from "lucide-react";',
    "src/components/design/stageshow/A.tsx",
    false,
  ],
  ["dark-variant", 'className="dark:opacity-50"', "src/x.tsx", true],
  ["z-index", 'className="z-[60]"', "src/x.tsx", true],
  ["z-index", 'className="z-20"', "src/x.tsx", false],
  ["text-size", 'className="text-[0.9rem]"', "src/x.tsx", true],
  ["text-size", 'className="text-6xl"', "src/x.tsx", true],
  ["text-size", 'className="text-[0.6875rem]"', "src/x.tsx", false],
  ["spacing", 'className="gap-7"', "src/x.tsx", true],
  ["spacing", 'className="md:gap-8"', "src/x.tsx", false],
  ["spacing", 'className="space-y-12"', "src/x.tsx", false],
  ["spacing", 'className="py-5"', "src/x.tsx", true], // the PRD's exit condition
  ["spacing", 'className="mb-3"', "src/x.tsx", true],
  ["spacing", 'className="py-1.5"', "src/x.tsx", true],
  ["spacing", 'className="gap-1"', "src/x.tsx", false], // the quarter step
  ["spacing", 'className="-mt-px"', "src/x.tsx", false],
  ["spacing", 'className="pb-[7px]"', "src/x.tsx", false], // 8px absorbing a hairline
  ["spacing", 'className="pb-[13px]"', "src/x.tsx", true],
  ["spacing", 'className="mt-[calc(2rem-1px)]"', "src/x.tsx", false],
  ["spacing", 'className="space-x-2"', "src/x.tsx", true],
  ["spacing", 'className="py-5"', "src/components/lab/X.tsx", false], // specimen
  ["timing", 'className="duration-300"', "src/x.tsx", true],
  ["timing", "transition: all 180ms cubic-bezier(0.2, 0, 0, 1);", "src/x.astro", true],
  ["timing", "cubic-bezier(0.215, 0.61, 0.355, 1)", "src/x.astro", false],
];

function selfTest() {
  let failed = 0;
  for (const [ruleId, line, file, shouldFlag] of FIXTURES) {
    const rule = RULES.find((r) => r.id === ruleId);
    const flagged = rule.test(line, file).length > 0;
    if (flagged !== shouldFlag) {
      failed += 1;
      console.error(`  ✗ ${ruleId}: expected ${shouldFlag}, got ${flagged} — ${line}`);
    }
  }
  console.log(failed === 0 ? `self-test: ${FIXTURES.length} fixtures pass` : `${failed} failed`);
  process.exit(failed === 0 ? 0 : 1);
}

// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
if (args.includes("--self-test")) selfTest();

const { violations, allowed } = scan();

if (args.includes("--list-allowlisted")) {
  for (const v of allowed) console.log(`  ${v.file}:${v.line}  [${v.rule}]  ${v.match}`);
  console.log(`${allowed.length} allowlisted match(es)`);
  process.exit(0);
}

if (violations.length > 0) {
  const byRule = Object.groupBy(violations, (v) => v.rule);
  for (const [rule, entries] of Object.entries(byRule)) {
    if (rule === "content") {
      console.error(`\ncontent — docs/content.md limits`);
      for (const v of entries) console.error(`  ${v.file}:${v.line}  [${v.match}] ${v.message}`);
    } else {
      console.error(`\n${rule} — ${entries[0].message}`);
      for (const v of entries) console.error(`  ${v.file}:${v.line}  ${v.match}`);
    }
  }
  console.error(
    `\n✗ ${violations.length} violation(s). Ratified exception? Add it to ` +
      `scripts/design-rules-allowlist.json with a reason — and to the doc's closed set.`,
  );
  process.exit(1);
}

console.log(`✓ design rules clean (${allowed.length} allowlisted)`);
