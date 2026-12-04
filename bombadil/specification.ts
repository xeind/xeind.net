// Properties the site must hold in every state Bombadil reaches while it clicks, types,
// scrolls and navigates. Run against the production build: `npm run build && npm run preview`
// in one terminal, `npm run test:ui` in another. The dev server adds hydration noise.
export {
  noUncaughtExceptions,
  noUnhandledPromiseRejections,
  noConsoleErrors,
} from "@antithesishq/bombadil/browser/defaults/properties";

export { defaultActions } from "@antithesishq/bombadil/browser/defaults";
