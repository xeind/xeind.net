import type { Project } from "@/lib/types";

const allProjects: Project[] = [
  {
    id: "rex-fingers",
    title: "rex-fingers",
    type: "Personal",
    description: "Letter hints over a Rex pane",
    longDescription: [
      "Letter hints over the paths, URLs and hashes in a [Rex](https://www.superlogical.com/rex) pane. Type a hint and the match goes to the clipboard.",
      "A port of [tmux-fingers](https://github.com/Morantron/tmux-fingers): Alt-f hints the focused pane, Alt-Shift-f every pane in the window.",
    ],
    technologies: ["Go", "Lua", "Rex"],
    imageUrl: "/projects/rex-fingers.svg",
    iconSize: "large",
    liveUrl: "https://github.com/xeind/rex-fingers",
    featured: true,
    year: 2026,
  },

  {
    id: "vallow",
    title: "Vallow",
    type: "Personal",
    description: "Static analysis in the terminal and Neovim",
    longDescription: [
      'Lazygit-style terminal UI for [fallow](https://docs.fallow.tools "Rust static-analysis engine") findings: dead code, duplicates and complexity, with a code preview.',
      "Began as a native Neovim split in Lua; the Go rewrite runs anywhere a terminal does.",
    ],
    technologies: ["Go", "Rust", "Lua", "Neovim"],
    imageUrl: "/projects/fallow.svg",
    liveUrl: "https://github.com/xeind/vallow",
    projectLinks: [{ label: "Neovim Plugin", url: "https://github.com/xeind/vallow.nvim" }],
    featured: true,
    year: 2026,
  },

  {
    id: "nightingale",
    title: "Nightingale",
    type: "Personal",
    description: "Theme for Zed and Neovim",
    longDescription: [
      "Warm contrast theme for [Zed](https://zed.dev/extensions/nightingale) and [Neovim](https://github.com/xeind/nightingale.nvim).",
      "Dark and light variants with full TreeSitter support for Neovim.",
    ],
    liveUrl: "https://zed.dev/extensions/nightingale",
    agentPrompt:
      "Install the Nightingale theme (github.com/xeind/nightingale.nvim) in Zed, Neovim, and every terminal or CLI tool I use that its EXTRAS.md covers. Back up each config first.",
    // The download is src/pages/themes/nightingale.ts, a build-time copy of url.
    themeImport: {
      url: "https://raw.githubusercontent.com/xeind/nightingale.nvim/main/extras/ghostty/nightingale",
      downloadPath: "/themes/nightingale",
    },
    technologies: ["Zed", "Neovim", "Lua", "TreeSitter"],
    featured: true,
    year: 2025,
    imageUrl: "/projects/nightingale.svg",
  },

  {
    id: "tockpad",
    title: "Tockpad",
    type: "Personal",
    description: "Keyboard navigation for macOS",
    longDescription: [
      "Free, open-source keyboard navigation for macOS. Press a hotkey and every clickable element gets a letter tag; type it to click.",
      "Rust and AppKit with a SwiftUI settings window: one small binary with no runtime dependencies beyond macOS.",
    ],
    technologies: ["Rust", "AppKit", "SwiftUI"],
    imageUrl: "/projects/tockpad.svg",
    liveUrl: "https://github.com/xeind/tockpad",
    featured: true,
    year: 2026,
  },

  {
    id: "pi-extensions",
    title: "pi extensions",
    type: "Personal",
    description: "Extensions for the pi coding agent",
    longDescription: [
      "pi-tatui redraws a [pi](https://pi.dev) session: each tool call becomes one compact row with a braille wave, a timer, then a check or a cross.",
      "[pi-nvim-lsp](https://pi.dev/packages/pi-nvim-lsp) gives pi the language servers and formatters from a Neovim config, found where Neovim finds them.",
    ],
    technologies: ["TypeScript", "Neovim"],
    projectLinks: [{ label: "pi-nvim-lsp", url: "https://pi.dev/packages/pi-nvim-lsp" }],
    featured: true,
    year: 2026,
    imageUrl: "/projects/pi-extensions.svg",
  },

  {
    id: "inobra",
    title: "Inobra",
    type: "Personal",
    description: "A job search that runs on my own machine",
    longDescription: [
      "A browser over scraped job listings and an application tracker, built on a fork of [ai-job-search](https://github.com/MadsLorentzen/ai-job-search).",
      "Bun serves and bundles it in one process. It runs on a home server, reachable over Tailscale.",
    ],
    technologies: ["TypeScript", "React", "Bun"],
    imageUrl: "/projects/inobra.svg",
    // Hidden: the owner left Inobra off the page (2026-12-14).
    featured: false,
    year: 2026,
  },

  {
    id: "caleido",
    title: "Caleido",
    type: "Personal",
    description: "Film grain, halation and bloom for photos",
    longDescription: [
      "A desktop app on [GPUI](https://www.gpui.rs) that gives a photo film grain, halation and bloom, with tone controls from warmth to fade.",
      "The preview renders at 480 px while a slider moves and sharpens to 1080 px when it stops. Export runs at full size.",
      "Each stage is cached, so moving one slider re-renders only the stages after it.",
    ],
    technologies: ["Rust", "GPUI"],
    featured: true,
    year: 2026,
    imageUrl: "/projects/caleido.svg",
  },

  {
    id: "pioneerdev-ai",
    title: "Pioneer Dev",
    type: "Client",
    description: "Landing page redesign, 98+ Lighthouse performance",
    longDescription: [
      "Redesigned the landing page end to end: new themes, a rebuilt stack, and a move to [Astro](https://astro.build).",
      "Lighthouse performance above 98.",
    ],
    technologies: ["Astro", "TypeScript"],
    liveUrl: "https://pioneerdev.ai",
    featured: true,
    year: 2026,
    imageUrl: "/projects/pioneer.svg",
  },

  {
    id: "matchguarantee",
    title: "Match Guarantee",
    type: "Client",
    description: "Lead funnels, call summaries and an AI chat",
    longDescription: [
      "Replaced a WordPress booking page with [Astro](https://astro.build) funnels on Cloudflare: every step saves to D1 and syncs to GoHighLevel.",
      "Sales calls are transcribed, summarized by a model and filed as CRM notes. The summary step costs under 0.1 cent a call.",
      "An AI coaching chat that turns a question into a lead, with session limits and a daily budget enforced on the server.",
    ],
    technologies: ["Astro", "Cloudflare", "D1", "TypeScript"],
    liveUrl: "https://matchguarantee.com",
    featured: true,
    year: 2026,
    imageUrl: "/projects/matchguarantee.svg",
  },

  {
    id: "chozi",
    title: "Chozi",
    type: "Client",
    description: "SEO pass on a Next.js property marketplace",
    longDescription: [
      "Server-rendered browse pages for every province, canton and zone on a [Next.js](https://nextjs.org) property marketplace, each in its own sitemap.",
      "One linked JSON-LD graph, templated meta descriptions, one H1 per page, and a listing map that loads near the viewport.",
    ],
    technologies: ["Next.js", "React", "TypeScript"],
    liveUrl: "https://chozi.com",
    featured: true,
    year: 2026,
    // The mark is inline in ProjectLogo.tsx; this path is the flag the grid
    // reads to render a mark at all, same as pioneer and yield.
    imageUrl: "/projects/chozi.svg",
    iconSize: "compact",
  },

  {
    id: "marryly",
    title: "MarrylyMatch",
    type: "Client",
    description: "Intake fields for a matchmaking app",
    longDescription: [
      "Ported the Match Guarantee intake fields (phone, country, calendar slot and choice fields) into the Marryly app.",
      "Fixed country-code parsing so a typed + or 00 reads as the start of a country code.",
    ],
    technologies: ["React Router", "TypeScript"],
    liveUrl: "https://marrylymatch.com",
    featured: true,
    year: 2026,
    imageUrl: "/projects/marryly.svg",
    iconSize: "large",
  },

  {
    id: "filipinameet",
    title: "filipinameet",
    type: "Client",
    description: "Framer to Astro, 67 to 90 Lighthouse performance",
    longDescription: [
      "Moved the marketing site off Framer and onto Astro.",
      "Lighthouse performance score went from 67 to 90.",
    ],
    technologies: ["React", "TypeScript"],
    liveUrl: "https://filipinameet.com",
    featured: true,
    year: 2026,
    imageUrl: "/projects/fmeet-seo.svg",
  },

  {
    id: "yield",
    title: "Yield",
    type: "Client",
    description: "Dark mode and faster queries for a Remix app",
    longDescription: [
      "Built dark mode from design tokens across tables, dialogs, sidebars and badges, then rolled it through every surface of the app.",
      "Indexed Prisma queries and cached lists, cutting lookups from 5–10 s to 100–200 ms.",
    ],
    technologies: ["React", "Remix", "Prisma"],
    featured: true,
    year: 2026,
    imageUrl: "/projects/yield.svg",
    iconSize: "compact",
  },
];

/** Every project the site lists: an entry with `featured: false` stays in
    the data and appears nowhere. */
export const projects = allProjects.filter((project) => project.featured !== false);
