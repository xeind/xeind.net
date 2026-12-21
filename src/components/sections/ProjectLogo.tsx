import clsx from "clsx";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { EASING } from "@/lib/config/animation";
import marrylyCouple from "@/assets/projects/marryly-couple.svg";
import filipinameetInk from "@/assets/projects/filipinameet-ink.svg";
import filipinameetInk75 from "@/assets/projects/filipinameet-ink-75.svg";

type ResolvedTheme = "light" | "dark" | "nightingale" | "blueprint";

/* An id for a gradient, mask or clip path, unique per mounted logo. The card
   and its open modal both draw the same mark, and a fixed id like
   "tockpad-match" then appears twice: url(#...) resolves to the first one in
   the document, and when that copy is hidden or torn down Safari paints the
   fill black. React's useId gives each copy its own; its ":" and "«»" are
   stripped so the id reads cleanly inside url(#...). */
function useSvgId(prefix: string) {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

interface ProjectLogoProps {
  projectId: string;
  theme: ResolvedTheme;
  className?: string;
  alt: string;
  /** True while the reader hovers the card: Tockpad and pi play their
      animations. The modal's copy of the mark never plays. */
  playing?: boolean;
}

const PIONEER_P_BODY =
  "M10.33,0c2.68,0,4.94.87,6.76,2.62,1.82,1.75,2.74,3.98,2.74,6.69s-.91,4.94-2.74,6.69c-1.82,1.75-4.08,2.62-6.76,2.62h-2.67c-.48,0-.86.39-.86.86v3.94c0,.49-.39.88-.88.88H.8c-.44,0-.8-.36-.8-.8V.86c0-.48.39-.86.86-.86h9.47Z";

const PIONEER_SPARKLE =
  "M8.71,5.96c.22-1.04,1.68-1.04,1.91,0v.05s.01,0,.01,0c0,.03.01.06.02.1.29,1.25,1.29,2.21,2.54,2.43,1.06.19,1.06,1.74,0,1.92-1.26.22-2.26,1.19-2.54,2.45l-.03.13c-.23,1.03-1.69,1.03-1.91,0l-.02-.12c-.27-1.27-1.27-2.24-2.53-2.46-1.06-.19-1.06-1.73,0-1.92,1.25-.22,2.25-1.19,2.53-2.45l.02-.09v-.04Z";
const YIELD_PATH =
  "M32.43 0H26.2c-1.54 0-3.01.65-4.05 1.79l-.05.06-10.04 10.63c-.35.2-.75.32-1.18.32-.07 0-.14 0-.2 0-1.45-.12-2.32-1.67-1.78-3.02L12.79 0H6.86c-1.3 0-2.46.83-2.88 2.06L.87 11.13c-.85 2.46.81 5.16 3.41 5.34.1 0 .19.01.28.01H5c1.12-.01 2.21-.24 3.22-.67 1-.44 1.92-1.07 2.68-1.89L21.63 2.56c.96-.35 2.06.77 1.43 1.81 0 0-10.38 15.17-13.7 19.81-.19.28-.51.44-.84.44-.57 0-1.03-.46-1.03-1.03v-5.25H0v2.51c0 2.14 1.73 3.88 3.87 3.88l15.26-.02L33.07 1.09c.26-.49-.09-1.09-.64-1.09Z";

const PIONEER_THEME: Record<ResolvedTheme, { body: string }> = {
  light: { body: "var(--logo-ink-100)" },
  dark: { body: "var(--logo-ink-100)" },
  nightingale: { body: "var(--logo-ink-100)" },
  blueprint: { body: "var(--logo-ink-100)" },
};

function PioneerLogo({
  colors,
  alt,
  className,
  reducedMotion,
}: {
  colors: { body: string };
  alt: string;
  className?: string;
  reducedMotion: boolean;
}) {
  const maskId = useSvgId("pioneer-sparkle-mask");
  const sparkleRef = useCallback((el: SVGPathElement | null) => {
    if (el) {
      el.style.animationDelay = `${-(performance.now() / 1000) % 4}s`;
    }
  }, []);

  return (
    <span
      role="img"
      aria-label={alt}
      className={clsx("inline-flex items-center justify-center select-none", className)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 19.83 24.3"
        className="h-full w-auto max-w-full"
      >
        {reducedMotion ? (
          <path d={`${PIONEER_P_BODY}${PIONEER_SPARKLE}`} fill={colors.body} fillRule="evenodd" />
        ) : (
          <>
            <defs>
              <mask id={maskId}>
                {/* eslint-disable-next-line shadcn/no-raw-colors -- mask luminance, never painted */}
                <rect width="100%" height="100%" fill="white" />
                <path
                  ref={sparkleRef}
                  d={PIONEER_SPARKLE}
                  // eslint-disable-next-line shadcn/no-raw-colors -- mask luminance, never painted
                  fill="black"
                  className="pioneer-sparkle-cutout"
                />
              </mask>
            </defs>
            <path d={PIONEER_P_BODY} fill={colors.body} mask={`url(#${maskId})`} />
          </>
        )}
      </svg>
    </span>
  );
}

// Geometry from public/projects/fallow.svg; the baked hex there is for the
// repo's own README, while here the mark rides the ink ladder like the rest.
const VALLOW_PATH =
  "M56.195.128c-.264.064-.947.187-1.515.264q-1.031.142-13.245.18c-10.86.039-12.285.052-12.858.148-3.422.554-6.291,1.818-8.662,3.822-.664.561-1.727,1.631-2.237,2.249-1.192,1.463-2.307,3.558-2.894,5.446-.496,1.618-.541,2.114-.548,6.026-.006,1.843-.006,3.377,0,3.416.006.032.09-.2.187-.516.232-.767.722-1.979,1.102-2.739,1.611-3.216,3.88-5.543,6.864-7.045,1.805-.909,3.261-1.36,5.607-1.727.303-.052,3.371-.09,9.313-.122,7.928-.039,8.92-.058,9.41-.155,1.405-.277,2.269-.554,3.319-1.076,2.423-1.199,3.899-2.913,6.129-7.09.335-.625.606-1.154.606-1.179,0-.052.006-.052-.58.097ZM46.514,13.437c-1.476.29-1.818.303-10.332.348-7.058.039-8.198.058-8.733.148-1.998.342-3.435.793-5.06,1.592-3.049,1.489-5.401,3.809-6.832,6.735-.645,1.315-1.096,2.752-1.25,3.996-.077.599-.135,7.96-.064,7.96.019,0,.084-.18.148-.406.058-.219.271-.806.471-1.302,1.289-3.255,3.255-5.827,5.685-7.431,1.392-.922,2.688-1.495,4.293-1.914,1.65-.432,1.682-.432,7.187-.483,4.757-.039,5.027-.045,5.711-.18,3.345-.651,5.62-2.269,7.515-5.343.574-.922,1.985-3.629,1.985-3.796,0-.045-.277-.013-.722.077ZM26.256,27.031c-2.159.29-3.945.967-5.897,2.256-3.468,2.295-5.885,6.432-6.155,10.564l-.052.703.993-.039c2.23-.097,4.022-.535,5.891-1.463,1.553-.767,2.585-1.528,3.867-2.842,1.586-1.631,2.771-3.526,3.725-5.955.296-.748.806-2.404.973-3.145l.039-.174-1.366.006c-.754.006-1.663.045-2.017.09ZM12.346,40.373l1.355.179-.016-.178c-.072-.756-.368-2.464-.567-3.243-.639-2.531-1.575-4.561-2.941-6.379-1.106-1.467-2.033-2.352-3.476-3.309-1.737-1.157-3.458-1.819-5.658-2.197l-.98-.164-.038.703c-.254,4.132,1.619,8.543,4.768,11.258,1.774,1.526,3.459,2.423,5.564,2.984.346.09,1.243.243,1.99.345Z";

function VallowLogo({ className, alt }: { className?: string; alt: string }) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={clsx("inline-flex items-center justify-center select-none", className)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 56.775 40.553"
        className="h-full w-auto max-w-full"
      >
        <path d={VALLOW_PATH} fill="var(--logo-ink-100)" />
      </svg>
    </span>
  );
}

// filipinameet's mark as two CSS masks, one per ink tone: the full-ink paths
// and the one path a step lighter. Inline, its 6.7KB of paths shipped twice,
// in the page's HTML and again in this island's JavaScript; as masks it is
// two small cached files, and the theme's ink still shows through.
function MaskLayer({ src, ink }: { src: string; ink: string }) {
  const mask = `url('${src}')`;
  return (
    <span
      aria-hidden
      className="absolute inset-0"
      style={{
        backgroundColor: ink,
        maskImage: mask,
        WebkitMaskImage: mask,
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}

function FilipinaMeetLogo({ className, alt }: { className?: string; alt: string }) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={clsx("relative inline-block select-none", className)}
      style={{ aspectRatio: "54 / 48" }}
    >
      <MaskLayer src={filipinameetInk.src} ink="var(--logo-ink-100)" />
      <MaskLayer src={filipinameetInk75.src} ink="var(--logo-ink-75)" />
    </span>
  );
}

// Geometry from src/assets/projects/nightingale-*.svg. Those four files held
// this one path, each filled with its theme's --logo-ink-100 as a hex, and
// were swapped by theme as <img> sources. After a theme switch the swap could
// miss (the dark file stayed on in Kozo, a pale bird on a pale plate), so the
// mark is drawn inline and rides the ink ladder like the rest.
const NIGHTINGALE_PATH =
  "M352.29,48.05c-23.04,25.47-60.66,56.79-77.38,85.72-3.85,6.66-4.66,6.92,2.05,10.89,7.39,4.39,36.8,14.92,39.74,19.06.46.65,1.01,1.02.36,1.86-1.79,3.56-19.97,8.09-24.5,9.35-12.23,3.39-29.39,5.13-40.25,8.98-6.25,2.22-19.66,19.45-24.55,25.41-14.82,18.06-31.04,39.58-43.66,59.19-2.04,3.16-9.52,13.48-7.12,16.53,2.5,3.17,24.39,2.94,22.11,14.26-2.38-.53-3.19-2.45-5.66-3.52-9.64-4.14-34.2-2.82-44.45.06-4.1,1.15-6.93,3.23-10.86,4.19-1.51-7.73,4.49-8.31,8.81-12.48-3.25-.14-6.64.73-9.71,1.67-4.77,1.48-8.47,4.58-13.06,5.67-1.82-11.27,14.8-14.24,23.14-14.68,6.96-.37,13.16,2.26,19.42-1.9,5.67-3.77,13.77-21.22,16.84-27.97,3.44-7.57,9.14-17.21,6.75-25.46-2.63-4.45-26.15-3.07-30.93-.92-7.25,3.26-27.28,25-33.4,31.98-1.88,2.15-7.79,8.65-6.91,11.3.84,2.53,18.96,2.5,17.57,10.75-5.37-.96-10.23-3.2-15.8-3.66-12.55-1.02-26.51.29-37.83,5.87l.7-4.08,7.38-6.2c-3.28-1.29-18.8,6.16-19.83,5.13-.55-2.85,1.75-4.59,3.73-6.17,11.43-9.15,28.88.17,40.71-10.73,4.35-4.01,22.23-29.28,22.99-34.34.8-5.4-2.1-6.58-6.22-8.87-5.25-2.92-11.67-4.8-17.15-7.83-26.3-14.51-38.65-37.76-49.02-64.85-6.05-15.79-10.18-38.65-24.63-48.84-12.19-8.59-28.44-7.06-41.67-12.69.04-.96,10.97-6.31,12.72-7.11,7.69-3.5,16.27-5.27,23.55-8.78,5.98-2.88,11.68-7.75,17.59-11.05,28.29-15.82,59.03-16.84,81.69,8.93,5.59,6.35,11.38,19.64,18.22,22.92,8.14,3.91,27.53,6.78,37.1,8.45,24.72,4.3,31.13,8.09,52.23-7.56,28.5-21.14,51.4-49.33,77.94-72.67,8.57-7.53,19.46-15.92,31.8-13.41,3.02.61,4.84,3.89,6.81,4.24,3.76.68,8.04-2.91,10.8,3.14,5.6,12.32-10.32,31.55-18.16,40.22Z";

function NightingaleLogo({ className, alt }: { className?: string; alt: string }) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={clsx("inline-flex items-center justify-center select-none", className)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 371.62 300.03"
        className="h-full w-auto max-w-full"
      >
        <path d={NIGHTINGALE_PATH} fill="var(--logo-ink-100)" />
      </svg>
    </span>
  );
}

function YieldLogo({ className, alt }: { className?: string; alt: string }) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={clsx("inline-flex items-center justify-center select-none", className)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 33.16 24.73"
        className="h-full w-auto max-w-full"
      >
        <path d={YIELD_PATH} fill="var(--logo-ink-100)" />
      </svg>
    </span>
  );
}

// Geometry from the Chozi brand file. The source is a white house on the
// brand's own ground; here it rides the ink ladder like Vallow and Yield. The
// viewBox is cropped to the path's bounds so the mark fills its plate height.
const CHOZI_PATH =
  "M 513.82 174.334 C 513.976 174.328 514.132 174.319 514.288 174.317 C 527.551 174.14 542.327 179.638 553.914 185.892 C 570.114 194.635 584.592 207.533 599.377 218.468 C 620.363 233.99 640.797 249.768 661.251 265.968 C 669.957 272.864 679.059 279.418 687.411 286.731 C 698.156 296.139 709.192 305.247 719.865 314.719 C 726.406 320.523 733.174 328.557 740.757 332.825 C 741.671 333.34 741.257 333.308 742.317 332.894 C 748.367 330.531 769.451 309.353 775.855 303.877 C 808.905 275.618 905.854 195.742 942.063 186.216 C 949.606 184.231 957.069 184.313 963.919 188.402 C 973.795 194.297 977.054 204.988 979.656 215.441 C 977.367 221.913 973.445 230.734 967.894 234.877 C 955.207 244.372 940.947 251.789 927.863 260.738 C 893.049 284.548 859.196 309.935 827.043 337.243 C 813.273 348.938 799.356 363.553 784.184 373.385 C 792.331 383.528 802.663 394.168 811.552 403.754 C 878.507 475.953 924.528 582.454 787.686 606.302 C 789.629 625.232 789.016 646.155 789.009 665.4 L 789.065 749.231 C 789.091 782.639 786.094 808.165 761.569 832.974 C 728.352 866.574 682.569 859.958 639.547 859.949 L 518.5 859.941 L 396.067 859.961 C 354.235 859.973 310.719 866.203 277.847 834.587 C 265.761 822.782 257.119 807.909 252.847 791.563 C 248.045 772.661 249.52 734.337 249.522 713.669 C 249.7 678.631 249.599 643.592 249.22 608.555 C 125.71 598.091 139.88 499.465 201.529 423.997 C 214.44 408.192 226.57 390.828 241.141 375.95 C 231.821 369.215 222.492 360.615 213.545 353.232 C 170.131 317.349 125.532 282.698 78.562 251.563 C 69.809 245.761 56.849 237.003 50.977 228.57 C 33.288 203.171 61.768 175.743 87.952 188.145 C 107.518 197.412 123.231 211.545 140.919 223.768 C 171.125 244.901 200.234 267.598 229.135 290.469 C 239.029 298.264 272.012 328.944 281.011 334.008 L 281.841 334.464 C 288.407 329.475 309.59 308.391 317.978 300.89 C 356.359 266.062 397.096 233.924 439.901 204.705 C 470.551 184.057 477.509 178.846 513.82 174.334 z M 323.075 373.073 C 360.755 417.755 419.399 468.894 413.964 533.832 C 412.492 551.009 404.215 566.885 390.975 577.927 C 362.269 602.143 341.681 600.819 309.286 608.412 C 309.683 622.74 308.548 637.268 308.334 651.684 C 308.129 677.991 308.069 704.3 308.154 730.608 C 308.196 747.313 306.804 771.562 312.584 787.411 C 314.562 792.835 326.361 799.701 332.005 800.279 C 353.445 802.3 375.802 801.637 397.35 801.637 L 523.5 801.593 L 645.628 801.544 C 661.873 801.539 678.133 801.698 694.374 801.468 C 705.132 801.315 712.68 798.782 720.416 791.193 C 724.911 786.857 728.028 781.291 729.378 775.193 C 731.451 765.564 730.865 739.12 730.876 727.893 L 730.853 645.671 C 730.733 633.69 730.749 621.709 730.901 609.728 C 717.501 610.339 707.225 608.549 694.874 606.287 C 564.777 582.459 619.008 462.57 681.785 397.429 C 688.174 390.799 694.529 381.578 700.477 375.19 C 700.804 374.834 701.137 374.482 701.474 374.136 C 692.367 369.23 673.629 351.074 664.438 343.465 C 637.859 321.232 610.673 299.734 582.912 278.995 C 564.543 265.012 531.541 238.594 511.566 230.938 C 456.88 258.616 412.129 298.16 365.082 336.938 C 351.117 348.449 338.571 364.802 323.075 373.073 z M 752.992 551.986 C 772.656 549.854 809.894 549.032 818.92 528.473 C 810.271 483.936 772.441 447.661 742.903 415.712 C 718.883 446.382 675.169 489.76 673.429 531.323 C 672.529 552.826 738.626 552.213 752.992 551.986 z M 286.873 551.829 C 303.559 549.594 346.897 546.061 354.002 533.36 C 366.767 510.542 321.796 458.7 307.511 442.275 C 301.194 435.011 290.25 422.131 284.958 418.688 C 284.324 418.271 283.665 417.893 282.985 417.555 C 280.664 420.335 278.433 422.789 275.976 425.513 C 254.028 449.842 233.373 476.771 219.885 506.811 C 215.515 516.543 207.329 533.416 218.913 541.684 C 236.165 552.703 267.007 552.486 286.873 551.829 z";

function ChoziLogo({ className, alt }: { className?: string; alt: string }) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={clsx("inline-flex items-center justify-center select-none", className)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="40 172 944 692"
        className="h-full w-auto max-w-full"
      >
        <path d={CHOZI_PATH} fill="var(--logo-ink-100)" />
      </svg>
    </span>
  );
}

// Geometry from the Match Guarantee brand file. The source is a gold sheen —
// gold, pale gold, gold along one diagonal. The stops keep that shape but run
// ink → tertiary → ink, the way the slavicmeet file leans on Nightingale's
// gold. Pure secondary → tertiary was tried and read as a peach heart there.
const MATCHGUARANTEE_PATH =
  "M204.749,27.701l11.981-11.981c10.129-10.129,23.782-15.72,38.095-15.72s27.965,5.591,38.095,15.72c10.129,10.13,15.72,23.783,15.72,38.096s-5.59,27.965-15.719,38.095l-72.775,61.716c-4.466,3.754-9.928,5.634-15.396,5.656-5.468-.022-10.929-1.902-15.395-5.656l-72.775-61.716c-10.129-10.13-15.72-23.783-15.72-38.095s5.591-27.966,15.72-38.096C126.708,5.591,140.361,0,154.674,0s27.966,5.592,38.095,15.72l11.981,11.981h0ZM204.749,149.602c2.671-.077,5.331-.87,7.647-2.409.463-.307.911-.644,1.344-1.011l5.728-4.858c-6.07-4.398-10.354-8.37-14.719-13.184-4.365,4.814-8.648,8.786-14.719,13.184l5.728,4.858c.432.367.881.703,1.344,1.011,2.316,1.538,4.976,2.332,7.647,2.409h0ZM204.749,112.828c1.033-1.593,1.979-3.204,2.841-4.83,5.073-9.567,7.263-19.737,7.263-30.222,0-7.911-1.292-15.362-3.598-21.976-1.678-4.814-3.883-9.186-6.506-12.968-2.623,3.782-4.828,8.155-6.506,12.968-2.306,6.614-3.598,14.066-3.598,21.976,0,10.485,2.19,20.655,7.263,30.222.862,1.626,1.808,3.236,2.841,4.83h0ZM182.669,135.082c6.428-4.553,11.756-9.349,16.103-14.343-1.954-2.737-3.677-5.526-5.18-8.361-5.844-11.022-8.367-22.659-8.367-34.601,0-8.934,1.49-17.439,4.149-25.068,2.309-6.624,5.517-12.587,9.414-17.604l-12.703-12.702c-8.352-8.352-19.613-12.952-31.412-12.952s-23.06,4.6-31.413,12.952c-8.352,8.352-12.952,19.613-12.952,31.413s4.6,23.06,12.952,31.412c19.765,16.639,39.759,33.191,59.407,49.854h0ZM226.83,135.082c19.649-16.663,39.642-33.216,59.407-49.854,8.353-8.352,12.952-19.613,12.952-31.412s-4.6-23.06-12.952-31.413c-8.353-8.352-19.613-12.952-31.413-12.952s-23.06,4.6-31.412,12.952l-12.703,12.702c3.897,5.017,7.105,10.981,9.414,17.604,2.659,7.629,4.149,16.133,4.149,25.068,0,11.942-2.522,23.579-8.367,34.601-1.503,2.834-3.225,5.623-5.179,8.361,4.347,4.994,9.675,9.79,16.103,14.343Z";

function MatchGuaranteeLogo({ className, alt }: { className?: string; alt: string }) {
  const sheenId = useSvgId("matchguarantee-sheen");
  return (
    <span
      role="img"
      aria-label={alt}
      className={clsx("inline-flex items-center justify-center select-none", className)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="100.003 0 210.007 159.002"
        className="h-full w-auto max-w-full"
      >
        <defs>
          <linearGradient
            id={sheenId}
            x1="175.402"
            y1="91.553"
            x2="236.222"
            y2="13.345"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="var(--logo-ink-100)" />
            <stop offset="0.5" stopColor="var(--color-tertiary)" />
            <stop offset="1" stopColor="var(--logo-ink-100)" />
          </linearGradient>
        </defs>
        <path d={MATCHGUARANTEE_PATH} fill={`url(#${sheenId})`} fillRule="evenodd" />
      </svg>
    </span>
  );
}

// Geometry from rex-fingers/assets/logo-claw-black.svg: the arm and its two
// claws, with the viewBox cropped to their bounds.
const REX_FINGERS_PATHS = [
  "m51.76 4.84c0.13-0.15 0.02-0.27-0.07-0.34-0.77-0.67-2.13-0.76-3.28-0.28-2.06 0.95-3.74 1.36-5.55 1.29-1.29-0.05-2.58-0.2-3.74 0.02-1.88 0.37-3.92 1.41-5.65 2.46-1.68 1.03-3.24 1.78-4.79 1.86-2.35 0.09-4.21 1-5.42 2.74-1.37 1.92-1.72 4.18-1.31 6.5 0.25 1.36 0.37 2.45 0.22 3.73-0.49 4.68-3.12 12.61-4.85 16.51-0.6 1.43-0.56 3.05-0.12 4.46 0.44 1.35 0.57 2.71 0.55 4.13-0.04 4.58-1.73 9.78-3.48 13.17-1.4 2.19-2.14 4.64-2.15 6.88-0.01 1.84 0.43 3.31 1.58 4.27 3.02 2.45 11 3.95 15.5 3.89 2.04-0.02 3.7-0.37 4.64-1.48 1.11-1.27 1.26-3.13 0.91-4.81-0.33-1.33-0.78-2.53-0.72-3.71 0.05-1.21 0.48-2.36 0.87-3.45 0.61-1.66 0.5-3.26-0.15-4.85-1.18-2.74-1.32-6.28-0.93-9.36 0.12-1.09 0.57-1.9 1.08-2.69 0.48-0.73 0.82-1.53 0.92-2.36 0.13-1.17 0.75-2.34 1.65-3.03 0.75-0.55 1.78-0.67 2.67-0.54 1.02 0.16 2.04 0.1 2.96-0.11 1.05-0.27 1.95-0.39 2.88-0.13 1.64 0.48 3.4 0.4 4.32-0.48 0.12-0.12 0.05-0.36-0.02-0.55-0.58-1.5-1.5-3.13-1.85-4.66-0.4-2.07 0.29-3.96 1.49-5.31 0.14-0.16 0.03-0.31-0.09-0.4-0.79-0.61-1.99-0.64-3.06-0.28-2.03 0.77-3.59 0.96-5.51 0.69-1.51-0.26-2.79-0.27-3.98 0.14-1.34 0.44-2.57 1.39-3.69 2.18-1 0.72-2.07 1.26-2.71 1.25 0.19-0.91 1.99-2.3 3-3.37 0.87-1.01 1.08-2.46 0.91-3.79-0.22-1.32 0.06-2.33 1.07-3.08 1.41-1.05 2.61-2.26 3.15-3.56 0.24-0.42 1.07-0.48 1.71-0.42 1.2 0.16 2.39-0.03 3.46-0.38 1.01-0.36 1.94-0.44 2.95-0.27 2.02 0.42 3.98 0.19 5.16-0.94 0.18-0.17 0.18-0.42 0.07-0.66-0.69-1.48-1.61-3.14-2.08-4.7-0.64-2.43 0.07-4.54 1.48-6.18z",
  "m53.97 5.3c-1.46 0.6-2.35 2.38-2.26 4.22 0.05 1.63 1.35 4.02 2.08 5.19 0.31 0.46 0.69 0.56 1.12 0.38 1.32-0.64 2.78-0.84 4.2-0.72 3.04 0.32 5.8 2.02 7.12 4.32 0.33 0.56 0.98 0.57 1.27 0.01 0.4-0.85 0.47-2.06 0.35-3.12-0.74-6.72-8.62-10.9-13.88-10.28z",
  "m52.14 29.13c-1.55 0.47-2.39 2.39-2.24 4.01 0.09 1.37 1.22 3.65 1.85 4.61 0.29 0.43 0.68 0.53 1.1 0.4 0.97-0.38 2.06-0.43 3.06-0.29 2.65 0.39 5.22 2.02 6.27 4.1 0.34 0.61 0.97 0.58 1.26 0 0.38-0.79 0.4-1.91 0.31-2.87-0.68-6.59-7.63-10.18-11.61-9.96z",
] as const;

function RexFingersLogo({ className, alt }: { className?: string; alt: string }) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={clsx("inline-flex items-center justify-center select-none", className)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="10 3 59 73"
        className="h-full w-auto max-w-full"
      >
        {REX_FINGERS_PATHS.map((d) => (
          <path key={d.slice(0, 12)} d={d} fill="var(--logo-ink-100)" />
        ))}
      </svg>
    </span>
  );
}

// Drawn with the logo-design skill (concept "Triggered tag"): the hint tag
// Tockpad draws over an element, in the state it takes on a match. Body
// radius and tail follow tockpad/src/overlay/tag_geometry.rs, in the body
// frame of tockpad.com/brand/assets/tag-mark.svg. The letters are "TP" in
// Inter Bold (public/fonts), outlined at that file's cap height, 8.74, and
// centred on the tag. The match in tockpad/themes/flat.toml is a raised gold
// button, lighter at the top than the bottom, inside a deeper hairline, with
// black letters. Here it is the logo ink, lighter at the top and mixed
// toward the plate at the deep end, so it sits in the same ink as every
// other mark; Nightingale's gold made it the one gold mark in a cream row.
// Kozo's ink is near black, so its lighter stop is the mixed one and the
// deep end is the ink itself. The house gradient, tertiary over secondary,
// was tried first: two greys in Kozo read as a disabled button, and gold
// into salmon in Nightingale read as peach. The letters are cut out so the
// plate stands in for the black.
const TOCKPAD_MATCH_STOPS = clsx(
  "[--match-top:color-mix(in_srgb,var(--logo-ink-100)_80%,var(--color-muted))]",
  "[--match-bottom:var(--logo-ink-100)]",
  "[[data-theme=dark]_&]:[--match-top:var(--logo-ink-100)]",
  "[[data-theme=dark]_&]:[--match-bottom:color-mix(in_srgb,var(--logo-ink-100)_76%,var(--color-muted))]",
  "[[data-theme=blueprint]_&]:[--match-top:var(--logo-ink-100)]",
  "[[data-theme=blueprint]_&]:[--match-bottom:color-mix(in_srgb,var(--logo-ink-100)_76%,var(--color-muted))]",
  "[[data-theme=nightingale]_&]:[--match-top:var(--logo-ink-100)]",
  "[[data-theme=nightingale]_&]:[--match-bottom:color-mix(in_srgb,var(--logo-ink-100)_76%,var(--color-muted))]",
);
const TOCKPAD_BODY_PATH =
  "M5.5 0.5H29.152A5 5 0 0 1 34.152 5.5V16.5A5 5 0 0 1 29.152 21.5H25.826Q19.526 21.5 18.376 25.6Q17.326 27.4 16.276 25.6Q15.126 21.5 8.826 21.5H5.5A5 5 0 0 1 0.5 16.5V5.5A5 5 0 0 1 5.5 0.5Z";
const TOCKPAD_LETTERS_PATH =
  "M9.87 8.11V6.63H17.01V8.11H14.34V15.37H12.55V8.11ZM18.24 15.37V6.63H21.65Q23.11 6.63 23.95 7.45Q24.78 8.26 24.78 9.58Q24.78 10.9 23.94 11.71Q23.09 12.51 21.61 12.51H20.03V15.37ZM20.03 11.07H21.32Q22.12 11.07 22.52 10.67Q22.93 10.27 22.93 9.58Q22.93 8.9 22.52 8.5Q22.12 8.11 21.32 8.11H20.03Z";

/* The match bounce from tockpad/src/overlay/shaders/flat.metal: a level runs
   0 to 1 on a spring and the tag scales by 1 - 4 * press * level * (1 -
   level), so it gives a little halfway and swings past its size as the
   level overshoots 1. press 0.05 and the spring (4 Hz, damping ratio 0.45)
   are the flat effect's defaults in tockpad/src/overlay/gpu/effects.rs. As a
   Motion spring, stiffness is (2 pi 4)^2 and damping 2 * 0.45 * 2 pi 4 for
   a unit mass. It is Tockpad's own feel, which is why it is not a
   SPRING_CONFIG entry. */
const TOCKPAD_PRESS = 0.05;
const TOCKPAD_SPRING_OMEGA = 2 * Math.PI * 4;
const TOCKPAD_SPRING = {
  type: "spring",
  stiffness: TOCKPAD_SPRING_OMEGA ** 2,
  damping: 2 * 0.45 * TOCKPAD_SPRING_OMEGA,
  mass: 1,
} as const;

function TockpadLogo({
  className,
  alt,
  playing,
  reducedMotion,
}: {
  className?: string;
  alt: string;
  playing: boolean;
  reducedMotion: boolean;
}) {
  const gradientId = useSvgId("tockpad-match");
  const level = useMotionValue(1);
  const scale = useTransform(level, (l) => 1 - 4 * TOCKPAD_PRESS * l * (1 - l));

  const bounce = useRef<ReturnType<typeof animate>>(undefined);

  // Leaving does not stop a bounce: stopping froze the tag mid-way (0.96)
  // until the next hover. A hover during a bounce does not restart it:
  // restarting snapped the scale (measured: a 0.035 jump in one frame, about
  // twice the spring's fastest real step). Only an unmount stops it.
  useEffect(() => {
    if (!playing || reducedMotion || level.isAnimating()) return;
    // jump, not set: set turns the 1 -> 0 step into velocity, and the spring
    // then flings the level below 0 first (measured: a 1.12 swell before the
    // dip). Tockpad's spring starts at rest.
    level.jump(0);
    bounce.current = animate(level, 1, TOCKPAD_SPRING);
  }, [playing, reducedMotion, level]);
  useEffect(() => () => bounce.current?.stop(), []);

  return (
    <motion.span
      role="img"
      aria-label={alt}
      // About the tag's body, not its whole box: the body is the top 21.5 of
      // 27.6 units, so its centre is 40% down, and the tail rides along.
      style={{ scale, transformOrigin: "50% 40%" }}
      className={clsx("inline-flex items-center justify-center select-none", className)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 34.652 27.6"
        className={clsx("h-full w-auto max-w-full", TOCKPAD_MATCH_STOPS)}
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="0"
            y1="0.5"
            x2="0"
            y2="21.5"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="var(--match-top)" />
            <stop offset="1" stopColor="var(--match-bottom)" />
          </linearGradient>
        </defs>
        <path
          d={`${TOCKPAD_BODY_PATH} ${TOCKPAD_LETTERS_PATH}`}
          fill={`url(#${gradientId})`}
          fillRule="evenodd"
        />
        <path d={TOCKPAD_BODY_PATH} fill="none" stroke="var(--match-bottom)" strokeWidth="1" />
      </svg>
    </motion.span>
  );
}

// Geometry from ai-job-search/gui/client/components/logo.tsx: a crown of three
// diamonds over a flared stem, an "i". The two back diamonds are cut by a
// band around the front one. The source cuts it with a white/black mask; an
// even-odd clip path cuts the same hole without naming a colour.
const INOBRA_CROWN_CUT_PATH =
  "M-100 -100H132V132H-100Z M14.38 2.81H17.61A2.17 2.17 0 0 1 19.78 4.98V8.21A2.17 2.17 0 0 1 17.61 10.38H14.38A2.17 2.17 0 0 1 12.21 8.21V4.98A2.17 2.17 0 0 1 14.38 2.81Z";
const INOBRA_STEM_PATH =
  "M13.96 13.36 L15.24 14.64 A1.07 1.07 0 0 0 16.76 14.64 L18.04 13.36 A0.45 0.45 0 0 1 18.81 13.66 Q19.15 22.06 20.62 26.43 A1.07 1.07 0 0 1 19.56 28 L12.44 28 A1.07 1.07 0 0 1 11.38 26.43 Q12.85 22.06 13.19 13.66 A0.45 0.45 0 0 1 13.96 13.36 Z";

function InobraLogo({ className, alt }: { className?: string; alt: string }) {
  const clipId = useSvgId("inobra-crown-cut");
  return (
    <span
      role="img"
      aria-label={alt}
      className={clsx("inline-flex items-center justify-center select-none", className)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="8 2.5 16 25.6"
        className="h-full w-auto max-w-full"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={INOBRA_CROWN_CUT_PATH} clipRule="evenodd" transform="rotate(45 16 6.6)" />
          </clipPath>
        </defs>
        <g fill="var(--logo-ink-100)">
          <g clipPath={`url(#${clipId})`}>
            <rect
              x="8.98"
              y="5.28"
              width="4.24"
              height="4.24"
              rx="0.85"
              transform="rotate(45 11.1 7.4)"
            />
            <rect
              x="18.78"
              y="5.28"
              width="4.24"
              height="4.24"
              rx="0.85"
              transform="rotate(45 20.9 7.4)"
            />
          </g>
          <rect
            x="13.31"
            y="3.91"
            width="5.37"
            height="5.37"
            rx="1.07"
            transform="rotate(45 16 6.6)"
          />
          <path d={INOBRA_STEM_PATH} />
        </g>
      </svg>
    </span>
  );
}

// pi's own mark, from pi.dev/favicon.svg: three blocks on a 560 grid. The
// source flips #111111 and #f6f6f6 on the system scheme; here it rides the
// ink ladder like the rest.
const PI_EXTENSIONS_PATH =
  "M420 280H280V140H0V0H420V280Z M560 560H420V280H560V560Z M140 560H0V140H140V280H280V420H140V560Z";

/* pi.dev's hero animation, replayed in ink: createHeroLogoController in
   pi.dev/assets/home-inline.js. On an 8 x 9 board a bar falls to row 6, then
   the left, top and right pieces fall into the mark, moving in whole cells at
   18 frames a second on an ease-out cubic. Row 6 flashes five times and
   clears, and the mark drops one row into place. The constants below are
   pi.dev's own; cells are [row, column] offsets from a piece's position. */
type PiPiece = {
  cells: readonly (readonly [number, number])[];
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  duration: number;
  holdAfter: number;
};
type PiFrame = { ms: number; cells: (readonly [number, number])[]; flashRow: boolean };

const PI_FRAME_MS = 1000 / 18;
const PI_CLEAR_ROW = 6;
const PI_SEQUENCE: readonly PiPiece[] = [
  // the bar that clears
  {
    cells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [0, 3],
    ],
    startX: 1,
    startY: -2,
    targetX: 1,
    targetY: 6,
    duration: 91,
    holdAfter: 11,
  },
  // left
  {
    cells: [
      [0, 0],
      [1, 0],
      [1, 1],
      [2, 0],
    ],
    startX: 0,
    startY: -3,
    targetX: 2,
    targetY: 3,
    duration: 91,
    holdAfter: 11,
  },
  // top
  {
    cells: [
      [0, 0],
      [0, 1],
      [0, 2],
      [1, 2],
    ],
    startX: 2,
    startY: -2,
    targetX: 2,
    targetY: 2,
    duration: 91,
    holdAfter: 11,
  },
  // right
  {
    cells: [
      [0, 0],
      [1, 0],
      [2, 0],
      [2, 1],
    ],
    startX: 5,
    startY: -3,
    targetX: 5,
    targetY: 4,
    duration: 91,
    holdAfter: 49,
  },
];

function buildPiFrames(): PiFrame[] {
  const frames: PiFrame[] = [];
  let settled: (readonly [number, number])[] = [];
  const place = (piece: PiPiece, x: number, y: number) =>
    piece.cells.map(([dy, dx]) => [y + dy, x + dx] as const);
  const hold = (ms: number, cells: (readonly [number, number])[], flashRow = false) => {
    for (let i = 0; i < Math.max(1, Math.round(ms / PI_FRAME_MS)); i++) {
      frames.push({ ms: PI_FRAME_MS, cells, flashRow });
    }
  };

  hold(28, settled);
  for (const piece of PI_SEQUENCE) {
    const fall = Math.abs(piece.targetY - piece.startY);
    const scaled = Math.min(392, piece.duration + Math.max(0, fall - 6) * 8);
    const count = Math.max(Math.round(scaled / PI_FRAME_MS), 7);
    for (let i = 0; i < count; i++) {
      const t = 1 - (1 - (i + 1) / count) ** 3;
      const x = Math.round(piece.startX + (piece.targetX - piece.startX) * t);
      const y = Math.round(piece.startY + (piece.targetY - piece.startY) * t);
      frames.push({ ms: PI_FRAME_MS, cells: [...settled, ...place(piece, x, y)], flashRow: false });
    }
    settled = [...settled, ...place(piece, piece.targetX, piece.targetY)];
    frames.push({ ms: 35, cells: settled, flashRow: false });
    hold(piece.holdAfter, settled);
  }
  for (let i = 0; i < 5; i++) hold(35, settled, i % 2 === 0);
  const floating = settled.filter(([row]) => row !== PI_CLEAR_ROW);
  hold(49, floating);
  hold(
    154,
    floating.map(([row, col]) => [row + 1, col] as const),
  );
  return frames;
}

const PI_FRAMES = buildPiFrames();
/** How long the finished mark rests before the build loops again. */
const PI_LOOP_REST_MS = 800;

function PiExtensionsLogo({
  className,
  alt,
  playing,
  reducedMotion,
}: {
  className?: string;
  alt: string;
  playing: boolean;
  reducedMotion: boolean;
}) {
  // null shows the static mark; a number is the frame on screen.
  const [frame, setFrame] = useState<number | null>(null);
  const wanted = useRef(false);
  const running = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // A timer chain, which the global reduced-motion clamp cannot reach, so it
  // checks the setting itself. Hovering starts a run; each finished run loops
  // while the card is still hovered, after a rest on the finished mark.
  // Leaving does not cut a run off: it plays out and lands on the mark, so the
  // build never stops half-stacked. The run lives in refs, not in the
  // effect's cleanup, so a hover change cannot break it.
  useEffect(() => {
    wanted.current = playing && !reducedMotion;
    if (!wanted.current || running.current) return;
    running.current = true;
    const show = (index: number) => {
      if (index < PI_FRAMES.length) {
        setFrame(index);
        timer.current = setTimeout(() => show(index + 1), PI_FRAMES[index].ms);
        return;
      }
      setFrame(null);
      if (wanted.current) {
        timer.current = setTimeout(() => show(0), PI_LOOP_REST_MS);
        return;
      }
      running.current = false;
    };
    timer.current = setTimeout(() => show(0), 0);
  }, [playing, reducedMotion]);

  // Only an unmount stops a run mid-way. Resetting the flag lets a remount
  // (React's development double mount) start again.
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      running.current = false;
    },
    [],
  );

  const current = frame !== null ? PI_FRAMES[frame] : null;

  return (
    <span
      role="img"
      aria-label={alt}
      className={clsx("inline-flex items-center justify-center select-none", className)}
    >
      {/* The mark's 560 box is board columns 2-5 and rows 3-6, 140 a cell.
          Pieces fall from above it and the bar sits a column to its left, so
          the svg lets them draw outside the box; the plate clips them. */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 560 560"
        className="h-full w-auto max-w-full overflow-visible"
      >
        {current ? (
          <g fill="var(--logo-ink-100)">
            {current.cells.map(([row, col]) => (
              <rect
                key={`${row}:${col}`}
                x={(col - 2) * 140}
                y={(row - 3) * 140}
                width="140"
                height="140"
                opacity={current.flashRow && row === PI_CLEAR_ROW ? 0.25 : 1}
              />
            ))}
          </g>
        ) : (
          <path d={PI_EXTENSIONS_PATH} fill="var(--logo-ink-100)" />
        )}
      </svg>
    </span>
  );
}

// The Caleido app's mark (grainbloom docs/plan/logo-decision.md). Three
// plates, each the bold hexagonal C dragged 70 units at 120 degrees from the
// others and slit only at the corner seams that run along its own drag. In
// ink a region's tone counts the plates over it: one is ink-35, two ink-55,
// all three ink-100. All three meet only on the C, and only between the
// seams, so the five-piece C is what the plates share; no plate is cut into
// five. Hovering shrinks the drag and the seams to nothing: the plates
// register into one solid C.
const CALEIDO_C =
  "M720 380 L472 237 L224 380 L224 666 L472 809 L720 666 L602 598 L472 673 L342 598 L342 448 L472 373 L602 448Z";

type CaleidoPoint = readonly [number, number];
const CALEIDO_CENTRE: CaleidoPoint = [472, 523];
/** The C's five sides in loop order, from the top arm's tip to the bottom
    arm's. Joint j, 1 to 4, is the corner where side j - 1 meets side j. */
const CALEIDO_SIDES: readonly {
  outer: readonly [CaleidoPoint, CaleidoPoint];
  inner: readonly [CaleidoPoint, CaleidoPoint];
}[] = [
  {
    outer: [
      [720, 380],
      [472, 237],
    ],
    inner: [
      [602, 448],
      [472, 373],
    ],
  },
  {
    outer: [
      [472, 237],
      [224, 380],
    ],
    inner: [
      [472, 373],
      [342, 448],
    ],
  },
  {
    outer: [
      [224, 380],
      [224, 666],
    ],
    inner: [
      [342, 448],
      [342, 598],
    ],
  },
  {
    outer: [
      [224, 666],
      [472, 809],
    ],
    inner: [
      [342, 598],
      [472, 673],
    ],
  },
  {
    outer: [
      [472, 809],
      [720, 666],
    ],
    inner: [
      [472, 673],
      [602, 598],
    ],
  },
];
const CALEIDO_COS30 = Math.cos(Math.PI / 6);
/** Each plate's drag direction and the joints where it is slit. Every
    joint's seam runs from the centre through its corner, parallel to the
    drag of exactly one plate, so a slit stays open as its plate is dragged. */
const CALEIDO_PLATES = [
  { dir: [0, -1], slits: [1, 4] },
  { dir: [CALEIDO_COS30, 0.5], slits: [2] },
  { dir: [-CALEIDO_COS30, 0.5], slits: [3] },
] as const;
const CALEIDO_DRAG = 70;
const CALEIDO_SEAM = 14;
/** Past the 0.3s band on purpose: the plates travel 70 units. */
const CALEIDO_IN_S = 0.42;
const CALEIDO_OUT_S = 0.56;
const CALEIDO_EASE = EASING.easeOutCubic as [number, number, number, number];

/* The run lives outside React state. A run that starts plays to its end;
   only then does the mark read the hover again and run the other way if it
   changed, so neither registering nor spreading is ever cut off. */
interface CaleidoRun {
  wanted: boolean;
  phase: "rest" | "in" | "held" | "out";
  controls?: ReturnType<typeof animate>;
  plates: (SVGPathElement | null)[];
  solid: SVGPathElement | null;
}

/** Where line p + t d crosses the line through a and b. */
function caleidoCross(
  p: CaleidoPoint,
  d: CaleidoPoint,
  a: CaleidoPoint,
  b: CaleidoPoint,
): CaleidoPoint {
  const e = [b[0] - a[0], b[1] - a[1]];
  const t = ((a[0] - p[0]) * e[1] - (a[1] - p[1]) * e[0]) / (d[0] * e[1] - d[1] * e[0]);
  return [p[0] + t * d[0], p[1] + t * d[1]];
}

/** Where the seam at joint j, half-width h, cuts side s: its outer and inner
    points, on the seam edge that faces the side. */
function caleidoCut(s: number, j: number, h: number): [CaleidoPoint, CaleidoPoint] {
  const side = CALEIDO_SIDES[s];
  const corner = CALEIDO_SIDES[j].outer[0];
  const [cx, cy] = CALEIDO_CENTRE;
  const len = Math.hypot(corner[0] - cx, corner[1] - cy);
  const d: CaleidoPoint = [(corner[0] - cx) / len, (corner[1] - cy) / len];
  const mid = [
    (side.outer[0][0] + side.outer[1][0]) / 2,
    (side.outer[0][1] + side.outer[1][1]) / 2,
  ];
  const sign = -d[1] * (mid[0] - cx) + d[0] * (mid[1] - cy) > 0 ? 1 : -1;
  const p: CaleidoPoint = [cx - d[1] * h * sign, cy + d[0] * h * sign];
  return [caleidoCross(p, d, ...side.outer), caleidoCross(p, d, ...side.inner)];
}

/** The piece made of sides a to b, between seams of half-width h. */
function caleidoPiece(a: number, b: number, h: number): CaleidoPoint[] {
  const [startOuter, startInner] =
    a === 0 ? [CALEIDO_SIDES[0].outer[0], CALEIDO_SIDES[0].inner[0]] : caleidoCut(a, a, h);
  const [endOuter, endInner] =
    b === 4 ? [CALEIDO_SIDES[4].outer[1], CALEIDO_SIDES[4].inner[1]] : caleidoCut(b, b + 1, h);
  const outer = [startOuter];
  const inner = [startInner];
  for (let s = a; s < b; s++) {
    outer.push(CALEIDO_SIDES[s].outer[1]);
    inner.push(CALEIDO_SIDES[s].inner[1]);
  }
  return [...outer, endOuter, endInner, ...inner.reverse()];
}

/** One closed subpath, wound clockwise, so the nonzero rule fills a set of
    them as their union. */
function caleidoRing(pts: readonly CaleidoPoint[]): string {
  const area = pts.reduce((sum, p, i) => {
    const q = pts[(i + 1) % pts.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const ring = area < 0 ? [...pts].reverse() : pts;
  return `M${ring.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")}Z`;
}

/** A piece dragged along (dx, dy): itself, its moved copy and the band each
    edge sweeps between them. */
function caleidoSwept(pts: readonly CaleidoPoint[], dx: number, dy: number): string {
  const moved = pts.map(([x, y]): CaleidoPoint => [x + dx, y + dy]);
  const parts = [caleidoRing(pts), caleidoRing(moved)];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    // An edge along the drag sweeps no area.
    if (Math.abs((b[0] - a[0]) * dy - (b[1] - a[1]) * dx) > 0.5) {
      parts.push(caleidoRing([a, b, [b[0] + dx, b[1] + dy], [a[0] + dx, a[1] + dy]]));
    }
  });
  return parts.join(" ");
}

/** Plate i's path at spread k, 1 at rest and 0 registered. */
function caleidoPlate(i: number, k: number): string {
  const { dir, slits } = CALEIDO_PLATES[i];
  const h = (CALEIDO_SEAM / 2) * k;
  const pieces: string[] = [];
  let first = 0;
  for (const joint of [...slits, 5]) {
    pieces.push(
      caleidoSwept(
        caleidoPiece(first, joint - 1, h),
        dir[0] * CALEIDO_DRAG * k,
        dir[1] * CALEIDO_DRAG * k,
      ),
    );
    first = joint;
  }
  return pieces.join(" ");
}

/** Draws the plates at progress p, 0 spread and 1 registered. Every clip
    and fill reads the plates through <use>, so three writes redraw them all. */
function drawCaleido(run: CaleidoRun, p: number) {
  CALEIDO_PLATES.forEach((_, i) => {
    run.plates[i]?.setAttribute("d", caleidoPlate(i, 1 - p));
  });
  // Registered, one plain path covers the stacked edges, which antialias
  // into a faint lighter rim.
  run.solid?.setAttribute("opacity", p === 1 ? "1" : "0");
}

function advanceCaleido(run: CaleidoRun) {
  const registering = run.phase === "rest" && run.wanted;
  const spreading = run.phase === "held" && !run.wanted;
  if (!registering && !spreading) return;
  run.phase = registering ? "in" : "out";
  run.controls = animate(registering ? 0 : 1, registering ? 1 : 0, {
    duration: registering ? CALEIDO_IN_S : CALEIDO_OUT_S,
    ease: CALEIDO_EASE,
    onUpdate: (p) => drawCaleido(run, p),
    onComplete: () => {
      run.phase = registering ? "held" : "rest";
      advanceCaleido(run);
    },
  });
}

function CaleidoLogo({
  className,
  alt,
  playing,
  reducedMotion,
}: {
  className?: string;
  alt: string;
  playing: boolean;
  reducedMotion: boolean;
}) {
  const plateId = useSvgId("caleido-plate");
  const clipA = useSvgId("caleido-clip-a");
  const clipB = useSvgId("caleido-clip-b");
  const run = useRef<CaleidoRun>({ wanted: false, phase: "rest", plates: [], solid: null });

  // Motion's animate() is out of reach of the global reduced-motion clamp,
  // so the flag gates the hover here. Changing it only updates what the run
  // wants; a run under way finishes first.
  useEffect(() => {
    run.current.wanted = playing && !reducedMotion;
    advanceCaleido(run.current);
  }, [playing, reducedMotion]);

  // Only an unmount stops a run mid-way. Back at rest, a remount (React's
  // development double mount) starts clean.
  useEffect(() => {
    const current = run.current;
    return () => {
      current.controls?.stop();
      current.phase = "rest";
      drawCaleido(current, 0);
    };
  }, []);

  const plate = (i: number) => `#${plateId}-${i}`;

  return (
    <span
      role="img"
      aria-label={alt}
      className={clsx("inline-flex items-center justify-center select-none", className)}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="163 171 617 673"
        className="h-full w-auto max-w-full"
      >
        <defs>
          {CALEIDO_PLATES.map((_, i) => (
            <path
              key={i}
              id={`${plateId}-${i}`}
              ref={(el) => {
                run.current.plates[i] = el;
              }}
              d={caleidoPlate(i, 1)}
            />
          ))}
          <clipPath id={clipA}>
            <use href={plate(0)} />
          </clipPath>
          <clipPath id={clipB}>
            <use href={plate(1)} />
          </clipPath>
        </defs>
        <g fill="var(--logo-ink-35)">
          <use href={plate(0)} />
          <use href={plate(1)} />
          <use href={plate(2)} />
        </g>
        <g fill="var(--logo-ink-55)">
          <g clipPath={`url(#${clipA})`}>
            <use href={plate(1)} />
            <use href={plate(2)} />
          </g>
          <g clipPath={`url(#${clipB})`}>
            <use href={plate(2)} />
          </g>
        </g>
        <g fill="var(--logo-ink-100)" clipPath={`url(#${clipA})`}>
          <g clipPath={`url(#${clipB})`}>
            <use href={plate(2)} />
          </g>
        </g>
        <path
          ref={(el) => {
            run.current.solid = el;
          }}
          d={CALEIDO_C}
          fill="var(--logo-ink-100)"
          opacity="0"
        />
      </svg>
    </span>
  );
}

// Marryly's couple drawing, traced from their raster logo (no vector exists).
// The trace is 25KB of path data, so it stays out of the island bundle: the
// file is a mask, loaded through the asset pipeline, and the ink shows
// through it, as ui/InlineIcon does for icons.
function MarrylyLogo({ className, alt }: { className?: string; alt: string }) {
  return (
    <span
      role="img"
      aria-label={alt}
      className={clsx("relative inline-block select-none", className)}
      style={{ aspectRatio: `${marrylyCouple.width} / ${marrylyCouple.height}` }}
    >
      <MaskLayer src={marrylyCouple.src} ink="var(--logo-ink-100)" />
    </span>
  );
}

export default function ProjectLogo({
  projectId,
  theme,
  className,
  alt,
  playing = false,
}: ProjectLogoProps) {
  const reducedMotion = useReducedMotion();

  if (projectId === "pioneerdev-ai") {
    const colors = PIONEER_THEME[theme];
    return (
      <PioneerLogo colors={colors} alt={alt} className={className} reducedMotion={reducedMotion} />
    );
  }

  if (projectId === "filipinameet") {
    return <FilipinaMeetLogo className={className} alt={alt} />;
  }

  if (projectId === "nightingale") {
    return <NightingaleLogo className={className} alt={alt} />;
  }

  if (projectId === "vallow") {
    return <VallowLogo className={className} alt={alt} />;
  }

  if (projectId === "yield") {
    return <YieldLogo className={className} alt={alt} />;
  }

  if (projectId === "chozi") {
    return <ChoziLogo className={className} alt={alt} />;
  }

  if (projectId === "matchguarantee") {
    return <MatchGuaranteeLogo className={className} alt={alt} />;
  }

  if (projectId === "rex-fingers") {
    return <RexFingersLogo className={className} alt={alt} />;
  }

  if (projectId === "tockpad") {
    return (
      <TockpadLogo
        className={className}
        alt={alt}
        playing={playing}
        reducedMotion={reducedMotion}
      />
    );
  }

  if (projectId === "pi-extensions") {
    return (
      <PiExtensionsLogo
        className={className}
        alt={alt}
        playing={playing}
        reducedMotion={reducedMotion}
      />
    );
  }

  if (projectId === "caleido") {
    return (
      <CaleidoLogo
        className={className}
        alt={alt}
        playing={playing}
        reducedMotion={reducedMotion}
      />
    );
  }

  if (projectId === "marryly") {
    return <MarrylyLogo className={className} alt={alt} />;
  }

  if (projectId === "inobra") {
    return <InobraLogo className={className} alt={alt} />;
  }

  return (
    <span className={clsx("select-none", className)} aria-hidden>
      {projectId}
    </span>
  );
}
