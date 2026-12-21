import type { ImageMetadata } from "astro";

// Personal Information
export interface PersonalInfo {
  name: string;
  location: string;
  tagline: string;
  bio: string;
  email: string;
  cvUrl: string;
  calComUrl: string;
  githubUrl: string;
  linkedinUrl: string;
}

// Projects
export interface Project {
  id: string;
  title: string;
  /** Who the work was for, not what kind of thing it is — one axis, so every
      card's corner tag answers the same question. */
  type: "Personal" | "Client";
  description: string;
  longDescription?: string[];
  projectLinks?: Array<{
    label: string;
    url: string;
  }>;
  technologies: string[];
  imageUrl?: string;
  liveUrl?: string;
  githubUrl?: string;
  /** A prompt the modal offers under "Copy to your agent", for a reader to
      paste into their coding agent. */
  agentPrompt?: string;
  /** A color scheme a reader imports into their terminal: `url` is what the
      modal copies, `downloadPath` the same file served from this site. */
  themeImport?: {
    url: string;
    downloadPath: string;
  };
  /** Set false to hide the project everywhere it is listed; the entry stays
      in the data. */
  featured?: boolean;
  /** Set false for a project with nothing to open — the grid renders it as a
      plate with no brackets and no modal, per the corner-bracket rule. */
  interactive?: boolean;
  year?: number;
  iconSize?: "compact" | "normal" | "large";
}

// Awards & Certifications
export interface Award {
  id: string;
  title: string;
  issuer: string;
  type: string;
  description: string;
  stats?: Array<{
    key: string;
    value: string;
  }>;
  year?: number;
  // Printed in the stage's corner exactly as written: a day for a one-off
  // ("Jul 18, 2026"), a span for a cohort ("Jun–Nov 2026").
  date?: string;
  url?: string;
  // Local logo: `import logo from "./logos/foo.png"` in awards.ts, then pass
  // the import here — Astro resolves it through astro:assets (optimized
  // format, real width/height). A plain string is also accepted for a
  // remote/hosted logo, which stays unoptimized.
  imageUrl?: string | ImageMetadata;
  iconSize?: "compact" | "normal" | "large";
}

// Experience
export interface Experience {
  id: string;
  company: string;
  companyUrl?: string;
  role: string;
  location: string;
  period: {
    start: string;
    end: string | "Present";
  };
  description: string;
  technologies?: string[];
  // Collapsed under the timeline's "earlier roles" toggle on the home page.
  // Still rendered in the HTML and listed in index.md.
  archived?: boolean;
}

// Tools
export interface Tool {
  name: string;
  description: string;
  url?: string;
}

export interface ToolCategory {
  label: string;
  tools: Tool[];
}
