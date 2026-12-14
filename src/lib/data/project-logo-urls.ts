import smeetBlueprint from "@/assets/projects/smeet-seo-blueprint.svg";
import smeetDark from "@/assets/projects/smeet-seo-dark.svg";
import smeetLight from "@/assets/projects/smeet-seo-light.svg";
import smeetNightingale from "@/assets/projects/smeet-seo-nightingale.svg";

/**
 * Themed project-logo URLs, resolved through the asset pipeline so the
 * files get content-hashed /_astro/ paths (immutable 1-year cache) instead
 * of fixed /projects/ URLs capped at 7 days. Keys match
 * EXTERNAL_LOGOS[].file in ProjectLogo.tsx.
 */
export const PROJECT_LOGO_URLS = {
  "smeet-seo": {
    light: smeetLight.src,
    dark: smeetDark.src,
    nightingale: smeetNightingale.src,
    blueprint: smeetBlueprint.src,
  },
} as const;
