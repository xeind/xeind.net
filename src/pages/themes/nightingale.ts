import type { APIRoute } from "astro";
import { projects } from "@/lib/data/projects";

/** The Ghostty color scheme from nightingale.nvim, copied at build time so
    the project modal can offer it as a same-origin download (a browser
    ignores `download` on a cross-origin link and opens the text instead).
    A failed fetch fails the build rather than ship a broken download. */
const NIGHTINGALE_GHOSTTY_URL = projects.find((project) => project.id === "nightingale")
  ?.themeImport?.url;

// One of the first two local builds failed with "TypeError: fetch failed"
// and the next passed, so a transient network error gets two more tries.
const ATTEMPTS = 3;

export const GET: APIRoute = async () => {
  if (!NIGHTINGALE_GHOSTTY_URL) throw new Error("Nightingale has no themeImport.url");
  let lastError: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const response = await fetch(NIGHTINGALE_GHOSTTY_URL, {
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error(`returned ${response.status}`);
      // Headers set here are dropped in a static build; public/_headers
      // sets the type for /themes/*.
      return new Response(await response.text());
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(
    `Nightingale Ghostty theme: ${NIGHTINGALE_GHOSTTY_URL} failed ${ATTEMPTS} times`,
    {
      cause: lastError,
    },
  );
};
