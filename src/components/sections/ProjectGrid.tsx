import { useEffect, useState, useRef, useCallback, Fragment, type SVGProps } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { projects } from "@/lib/data/projects";
import { useMounted } from "@/lib/hooks/useMounted";
import Badge from "@/components/ui/Badge";
import { DashedBorders, CornerBrackets, GradientBackground } from "@/components/ui/frame";
import ProjectLogo from "@/components/sections/ProjectLogo";
import AgentPrompt from "@/components/sections/AgentPrompt";
import ArrowUpRight from "@/components/ui/ArrowUpRight";
import InlineLink from "@/components/ui/InlineLink";
import Panel from "@/components/ui/Panel";
import SectionDivider from "@/components/ui/SectionDivider";
import { ICON_CONFIG } from "@/lib/config/design";
import { SPRING_CONFIG, CSS_TRANSITIONS } from "@/lib/config/animation";
import { useScrollbarCompensation } from "@/lib/hooks/useScrollbarCompensation";
import { useFocusTrap } from "@/lib/hooks/useFocusTrap";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { useCanHover } from "@/lib/hooks/useCanHover";
import {
  useAudioUnlock,
  playBrush,
  playClickLow,
  playClickSharp,
  playThump,
} from "@/lib/hooks/useClickSound";

type ResolvedTheme = "light" | "dark" | "nightingale" | "blueprint";

/* One island draws both sections, so they share one modal and one
   hydration. The last panel closes the page, so it drops its bottom edge.

   Tools runs six across, the "same card at six per row" specimen on /design:
   112/128px plates, a smaller name, and the type tag gone below 11rem. Six
   columns cannot land on whole cells: 6 × 136 + 5 × 16 = 896, and 136 is 8.5
   cells, so every other plate's texture starts half a cell out of phase. That
   was the owner's call over the three-across rule below. */
const PROJECT_SECTIONS = [
  {
    type: "Personal",
    title: "Tools",
    grid: "grid-cols-3 md:grid-cols-6",
    card: "h-28 sm:h-32",
    name: "bottom-2 text-sm",
    tag: "bottom-2",
  },
  {
    type: "Client",
    title: "Client work",
    grid: "grid-cols-1 min-[368px]:grid-cols-2 md:grid-cols-3",
    card: "h-32 sm:h-36",
    name: "bottom-3 text-base",
    tag: "bottom-3",
  },
] as const;

function getResolvedTheme(): ResolvedTheme {
  if (typeof document === "undefined") return "dark";

  const themeAttr = document.documentElement.getAttribute("data-theme");

  if (themeAttr === "dark" || themeAttr === "nightingale" || themeAttr === "blueprint") {
    return themeAttr;
  }

  return "light";
}

const t = CSS_TRANSITIONS.border;
const tFast = CSS_TRANSITIONS.fade;

/* Heights tuned by measured ink, not by eye alone: each mark was rasterized
   at plate size and its alpha coverage blended with its tight box
   (scratchpad ink-audit, 2026-08). compact sits at 40px desktop — one step
   under normal — which lands the wide airy marks (yield, smeet) in the same
   optical band as the solid 48px ones. */
const ICON_SIZES = {
  compact: { grid: "h-9 sm:h-10", modal: "h-10 sm:h-11" },
  normal: { grid: "h-10 sm:h-12", modal: "h-12 sm:h-14" },
  large: { grid: "h-12 sm:h-14", modal: "h-14 sm:h-16" },
};

type IconProps = SVGProps<SVGSVGElement> & {
  size: number;
  strokeWidth: number;
};

function CloseIcon({ size, strokeWidth, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path d="m18 6-12 12" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

/**
 * Renders `[label](url)` inside a description line as a real link, so a project
 * can point at a dependency mid-sentence instead of pushing it into a row of
 * buttons underneath. Markdown's title syntax — `[label](url "hint")` — becomes
 * the link-hint tooltip. Anything that is not a link passes through untouched.
 */
function withLinks(text: string) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);

  /* Join the last two words with a no-break space, so no bullet ends on a
     lone word. `text-wrap: pretty` asks for the same thing, but browsers
     without it left Tockpad's "it." and Chozi's "viewport." alone on a line
     (measured 2026-12-14). The space lives in the last plain-text part that
     has one; when a bullet ends on a link, that space sits just before it,
     and the link itself must not wrap either: "ai-job-search" broke at its
     hyphens on a phone and left "search." alone. */
  const last = parts.findLastIndex((part, i) => i % 2 === 0 && part.includes(" "));
  if (last !== -1) {
    const at = parts[last].lastIndexOf(" ");
    parts[last] = `${parts[last].slice(0, at)}\u00a0${parts[last].slice(at + 1)}`;
  }

  return parts.map((part, i) => {
    const match = part.match(/^\[([^\]]+)\]\(([^\s)]+)(?:\s+"([^"]*)")?\)$/);
    if (!match) return part;

    return (
      <InlineLink
        key={i}
        href={match[2]}
        external
        hintLabel={match[3]}
        className={last !== -1 && i === last + 1 ? "whitespace-nowrap" : ""}
      >
        {match[1]}
      </InlineLink>
    );
  });
}

function getPrimaryProjectUrl(project: (typeof projects)[0]) {
  return project.liveUrl || project.projectLinks?.[0]?.url || project.githubUrl;
}

/** Static borders for the modal (no hover effects) */
function ModalBorders() {
  return (
    <>
      <div className="border-accent/30 absolute top-0 right-0 left-0 z-10 border-t border-solid" />
      <div className="border-accent/30 absolute top-0 right-0 bottom-0 z-10 border-r border-solid" />
      <div className="border-accent/30 absolute right-0 bottom-0 left-0 z-10 border-b border-solid" />
      <div className="border-accent/30 absolute top-0 bottom-0 left-0 z-10 border-l border-solid" />
    </>
  );
}

/** Static corner brackets for the modal */
function ModalCornerBrackets() {
  return (
    <>
      <div className="absolute top-0 left-0 z-20">
        <div className="bg-tertiary h-px w-2" />
        <div className="bg-tertiary h-2 w-px" />
      </div>
      <div className="absolute top-0 right-0 z-20">
        <div className="bg-tertiary ml-auto h-px w-2" />
        <div className="bg-tertiary ml-auto h-2 w-px" />
      </div>
      <div className="absolute bottom-0 left-0 z-20">
        <div className="bg-tertiary h-2 w-px" />
        <div className="bg-tertiary h-px w-2" />
      </div>
      <div className="absolute right-0 bottom-0 z-20">
        <div className="bg-tertiary ml-auto h-2 w-px" />
        <div className="bg-tertiary ml-auto h-px w-2" />
      </div>
    </>
  );
}

export default function ProjectGrid({
  zedDownloads = {},
}: {
  /** Zed extension download counts by project id, fetched at build time. */
  zedDownloads?: Record<string, number>;
}) {
  const [activeProject, setActiveProject] = useState<(typeof projects)[0] | null>(null);
  // The card under the pointer, so its mark can play (Tockpad, pi).
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  // Only a real hover plays a mark: a tap would start it and never end it.
  const canHover = useCanHover();
  const modalRef = useRef<HTMLDivElement>(null);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(getResolvedTheme);
  const mounted = useMounted();
  const prefersReducedMotion = useReducedMotion();
  useAudioUnlock();
  const brush = useCallback(() => {
    if (prefersReducedMotion) return;
    playBrush();
  }, [prefersReducedMotion]);
  const clickLow = useCallback(() => {
    if (prefersReducedMotion) return;
    playClickLow();
  }, [prefersReducedMotion]);
  const clickSharp = useCallback(() => {
    if (prefersReducedMotion) return;
    playClickSharp();
  }, [prefersReducedMotion]);
  const thump = useCallback(() => {
    if (prefersReducedMotion) return;
    playThump();
  }, [prefersReducedMotion]);
  const activeProjectUrl = activeProject ? getPrimaryProjectUrl(activeProject) : undefined;

  /* The open morph runs on the modal's transition; the close morph runs on
     the card's, because the card is the element left holding the layoutId.
     Exit about a fifth faster than enter: the reader asked for the close and
     is already looking past it. Every card-side layoutId child takes the same
     spring so title, plate and arrow land together. */
  const openTransition = prefersReducedMotion ? { duration: 0 } : SPRING_CONFIG.noBounce;
  const closeTransition = prefersReducedMotion
    ? { duration: 0 }
    : { ...SPRING_CONFIG.noBounce, duration: 0.24 };

  // Apply scrollbar compensation when modal is open
  useScrollbarCompensation(!!activeProject);

  // Trap focus within modal when open
  useFocusTrap(modalRef, !!activeProject);

  /* No animation guard on either handler. The morph is a spring, and Motion
     retargets it from wherever it is, so a click that lands mid-flight
     reverses the motion instead of being dropped. The old 400ms lockout made
     a fast close-then-reopen feel dead, and had to track the spring's length
     by hand. Switching projects while open is handled by the `key` on the
     modal: the old one morphs home while the new one expands. */
  const handleClose = useCallback(() => {
    clickSharp();
    setActiveProject(null);
  }, [clickSharp]);

  const handleProjectClick = useCallback(
    (project: (typeof projects)[0]) => {
      clickLow();
      setActiveProject(project);
    },
    [clickLow],
  );

  // Handle Escape key
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handleClose();
      }
    }

    if (activeProject) {
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }
  }, [activeProject, handleClose]);

  // Keep project logo variants in sync with theme switcher
  useEffect(() => {
    const syncTheme = () => setResolvedTheme(getResolvedTheme());

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaQuery.addEventListener("change", syncTheme);

    return () => {
      observer.disconnect();
      mediaQuery.removeEventListener("change", syncTheme);
    };
  }, []);

  // Handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        handleClose();
      }
    }

    if (activeProject) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [activeProject, handleClose]);

  return (
    <>
      {/* Overlay + Modal — portaled to body to escape main's stacking context */}
      {mounted &&
        createPortal(
          <>
            <AnimatePresence initial={false}>
              {activeProject && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={openTransition}
                  className="fixed inset-0 z-40 bg-black/30"
                />
              )}
            </AnimatePresence>

            <AnimatePresence initial={false}>
              {activeProject && (
                <div
                  key={activeProject.id}
                  className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
                >
                  <motion.div
                    layoutId={`card-${activeProject.id}`}
                    className="bg-card pointer-events-auto relative flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden"
                    style={{ borderRadius: 0 }}
                    ref={modalRef}
                    transition={openTransition}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-title"
                  >
                    <ModalBorders />
                    <ModalCornerBrackets />

                    {/* Close on the left, the project's link on the right. The
                        arrow keeps the corner it occupies on the plate, so it
                        travels straight up as the card opens instead of cutting
                        across it. Close stays first in the DOM and first in the
                        tab order. */}
                    <button
                      onClick={handleClose}
                      className="text-accent hover:text-tertiary border-accent/30 hover:border-tertiary/50 focus-visible:ring-accent absolute top-4 left-4 z-30 border border-dashed p-1.5 transition-colors focus:outline-none focus-visible:ring-2 motion-reduce:transition-none"
                      style={tFast}
                      aria-label="Close modal"
                    >
                      <CloseIcon
                        size={ICON_CONFIG.sizes.sm}
                        strokeWidth={ICON_CONFIG.strokeWidth}
                      />
                    </button>

                    {activeProjectUrl && (
                      /* aria-hidden and out of the tab order: the title below is
                         already a link to the same place, and this glyph carries
                         no name of its own. */
                      <motion.a
                        layoutId={`link-${activeProject.id}`}
                        href={activeProjectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={brush}
                        onClick={clickLow}
                        aria-hidden="true"
                        tabIndex={-1}
                        /* It flies and fades at once: the plate's arrow is
                           invisible until hover, so a keyboard open would
                           otherwise launch it from nothing. */
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={openTransition}
                        className="text-accent hover:text-tertiary absolute top-4 right-4 z-30 flex items-center leading-none transition-colors motion-reduce:transition-none"
                        style={tFast}
                      >
                        <ArrowUpRight size={ICON_CONFIG.sizes.md} />
                      </motion.a>
                    )}

                    {/* Image area */}
                    <motion.div
                      layoutId={`image-${activeProject.id}`}
                      className="bg-muted border-accent/30 relative flex h-[20vh] shrink-0 items-center justify-center border-b border-dashed"
                      transition={openTransition}
                    >
                      <div className="bg-grid-pattern pointer-events-none absolute inset-0 z-0 opacity-20" />
                      {activeProject.imageUrl ? (
                        <ProjectLogo
                          projectId={activeProject.id}
                          theme={resolvedTheme}
                          alt={activeProject.title}
                          className={`relative z-10 ${ICON_SIZES[activeProject.iconSize || "normal"].modal}`}
                        />
                      ) : (
                        <div className="text-foreground/60 font-mono text-[0.6875rem]">
                          {activeProject.id}
                        </div>
                      )}
                    </motion.div>

                    {/* Content. No layoutId: a plate has no content block to fly
                        from, and a shared id with only one end is not a morph —
                        it is a silent no-op that reads as jank. The body fades
                        in on its own instead; the plate's two labels still
                        morph, via title- and type-. */}
                    <motion.div
                      className="scrollbar-hide relative flex flex-col overflow-y-auto px-8 py-6"
                      transition={openTransition}
                    >
                      {/* Header — the plate's arrangement kept: name on the left,
                          kind opposite it on the right, rather than stacked. The
                          two morph from the plate's corners into the same
                          relationship, so nothing crosses the card on open. */}
                      <div className="mb-4">
                        <div className="flex items-baseline justify-between gap-4">
                          <motion.h3
                            id="modal-title"
                            layoutId={`title-${activeProject.id}`}
                            className="text-foreground font-serif text-xl"
                            transition={openTransition}
                          >
                            {activeProjectUrl ? (
                              <a
                                href={activeProjectUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onMouseEnter={brush}
                                onClick={clickLow}
                                className="group hover:text-tertiary transition-colors motion-reduce:transition-none"
                                style={t}
                              >
                                <span className="border-accent/30 border-b border-dashed pb-px transition-colors group-hover:border-solid">
                                  {activeProject.title}
                                </span>
                              </a>
                            ) : (
                              activeProject.title
                            )}
                          </motion.h3>
                          <motion.div
                            layoutId={`type-${activeProject.id}`}
                            className="flex shrink-0 items-center gap-1 font-mono text-[0.6875rem] tracking-wide"
                            transition={openTransition}
                          >
                            <span className="text-accent">{activeProject.type}</span>
                            <span className="text-foreground/60">·</span>
                            <span className="text-tertiary">{activeProject.year}</span>
                          </motion.div>
                        </div>

                        {activeProject.projectLinks && activeProject.projectLinks.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{
                              opacity: 0,
                              transition: { duration: 0.05 },
                            }}
                            className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2"
                          >
                            {/* No arrow per entry: the corner already carries one
                                for the project, and a row of them turns two
                                labels into six marks. The square between them is
                                the same bullet the description list uses. */}
                            {activeProject.projectLinks.map((link, i) => (
                              <Fragment key={link.url}>
                                {i > 0 && (
                                  <span
                                    aria-hidden="true"
                                    className="bg-foreground/50 h-1 w-1 shrink-0"
                                  />
                                )}
                                <a
                                  href={link.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onMouseEnter={brush}
                                  onClick={clickLow}
                                  className="group text-accent hover:text-tertiary inline-flex items-center text-sm transition-colors motion-reduce:transition-none"
                                  style={t}
                                >
                                  <span className="border-accent/30 border-b border-dashed pb-px transition-colors group-hover:border-solid">
                                    {link.label}
                                  </span>
                                </a>
                              </Fragment>
                            ))}
                          </motion.div>
                        )}

                        {/* Its own line, not in the tag: at 390px the tag plus
                            the count runs past the modal's edge. */}
                        {zedDownloads[activeProject.id] !== undefined && (
                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{
                              opacity: 0,
                              transition: { duration: 0.05 },
                            }}
                            className="text-tertiary mt-2 font-mono text-[0.6875rem] leading-4 tracking-wide"
                          >
                            {zedDownloads[activeProject.id].toLocaleString("en-US")} downloads on
                            Zed
                          </motion.p>
                        )}

                        {/* Technologies */}
                        {activeProject.technologies && activeProject.technologies.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{
                              opacity: 0,
                              transition: { duration: 0.05 },
                            }}
                            className="mt-2 flex flex-wrap gap-2"
                          >
                            {activeProject.technologies.map((tech) => (
                              <Badge key={tech}>{tech}</Badge>
                            ))}
                          </motion.div>
                        )}
                      </div>

                      {/* Dashed separator */}
                      <div className="border-accent/20 -mt-px mb-4 border-t border-dashed" />

                      {/* The things a reader takes away come first, above the
                          description: the agent prompt, then the theme. */}
                      {activeProject.agentPrompt && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0, transition: { duration: 0.05 } }}
                        >
                          <AgentPrompt
                            prompt={activeProject.agentPrompt}
                            label={activeProject.title}
                            onHover={brush}
                            onCopy={clickLow}
                          />
                        </motion.div>
                      )}

                      {activeProject.themeImport && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0, transition: { duration: 0.05 } }}
                        >
                          <AgentPrompt
                            prompt={activeProject.themeImport.url}
                            label={activeProject.title}
                            heading="Import theme"
                            copyLabel="Copy theme URL"
                            copied={{
                              title: "Copied theme URL",
                              hint: "paste it into your terminal's theme import",
                            }}
                            download={{
                              href: activeProject.themeImport.downloadPath,
                              filename: activeProject.id,
                            }}
                            onHover={brush}
                            onCopy={clickLow}
                          />
                        </motion.div>
                      )}

                      {/* Description. No `layout`: the modal is still resizing
                          as it morphs from the plate, and a layout-animated
                          child inside a resizing parent animates its own
                          position too — which reads as the text sliding in from
                          somewhere. It should only fade. */}
                      <motion.ul
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.05 } }}
                        className="text-foreground/80 mb-4 space-y-2 text-sm leading-6"
                      >
                        {(activeProject.longDescription || [activeProject.description])
                          .filter((point) => point.trim().length > 0)
                          .map((point, i) => (
                            <li key={i} className="flex items-start gap-4">
                              {/* h-8 is one line of leading-8 text at this
                                  size, so the dot centres on the first line
                                  instead of being nudged down by a margin that
                                  goes stale the moment the type scale moves. */}
                              <div className="flex h-8 shrink-0 items-center">
                                <div className="bg-foreground/50 h-1 w-1" />
                              </div>
                              <span className="font-serif text-base leading-8 [text-wrap:pretty]">
                                {withLinks(point)}
                              </span>
                            </li>
                          ))}
                      </motion.ul>
                    </motion.div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </>,
          document.body,
        )}

      {PROJECT_SECTIONS.map((section, index) => (
        <Fragment key={section.type}>
          {index > 0 && <SectionDivider variant="grid" />}
          <Panel
            {...(index === PROJECT_SECTIONS.length - 1
              ? { edges: "top" as const, ornaments: "top" as const }
              : {})}
          >
            <div className="space-y-4">
              <h2 className="text-foreground font-serif text-2xl leading-8">{section.title}</h2>

              {/* Three across at the cap, not four. The content column is 896 (56
            cells), so four columns with a 16px gap leave 848/4 = 212 per
            plate — 13 cells and a 4px remainder, which the plate's own 16px
            texture ends on as a sliver. Worse, each plate then starts 4px
            further out of phase than the last, so no two plates' grids line
            up with each other or with the page. Three columns divide it
            exactly: 3 × 288 + 2 × 16 = 896, 18 cells each, one shared phase.
            The only four-column width that works is 176 with a 64px gap, and
            four whole cells of air read as a different section. */}
              <div className={`grid w-full gap-4 ${section.grid}`}>
                {projects
                  .filter((project) => project.type === section.type)
                  .map((project) => {
                    const primaryUrl = getPrimaryProjectUrl(project);
                    // Nothing to open: no link, and no copy for a modal to show.
                    const openable =
                      project.interactive !== false &&
                      Boolean(primaryUrl || project.description || project.longDescription?.length);

                    return (
                      /* The wrapper is the hover group and owns the cell box; the
                 button fills it. The external-link anchor is a SIBLING of the
                 button, layered above it — an <a> inside a <button> is invalid
                 interactive nesting, unreliable for keyboards and readers. As
                 siblings each is its own tab stop and clicks never cross. */
                      /* A dead plate still answers a press — with a thump, not a click,
                 so the sound says "solid" where the click says "opens". The
                 handler sits on the wrapper because browsers drop pointer
                 events on a disabled button (Firefox drops them outright), so
                 the button lets them through to the wrapper instead. */
                      <div
                        key={project.id}
                        className={`group relative ${section.card}`}
                        onMouseEnter={() => canHover && setHoveredId(project.id)}
                        onMouseLeave={() => setHoveredId((id) => (id === project.id ? null : id))}
                        {...(openable ? {} : { onPointerDown: thump })}
                      >
                        <motion.button
                          layoutId={`card-${project.id}`}
                          {...(openable
                            ? { onMouseEnter: brush, onClick: () => handleProjectClick(project) }
                            : { disabled: true })}
                          className={`bg-muted focus-visible:ring-accent focus-visible:ring-offset-background absolute inset-0 overflow-hidden text-left transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none motion-reduce:transition-none ${openable ? "cursor-pointer" : "pointer-events-none"}`}
                          style={{ borderRadius: 0 }}
                          transition={closeTransition}
                        >
                          {openable && <span className="sr-only">View details for</span>}
                          <DashedBorders />
                          {/* Brackets promise a modal. A project with nothing written up
                    and nowhere to go gets the dashed border alone. */}
                          {openable && <CornerBrackets />}
                          {openable && <GradientBackground />}

                          {/* The plate: one figure carrying its own labels. @container so
                    the tag decides for itself whether it fits — the same card
                    is used at three and at six per row. */}
                          <motion.div
                            layoutId={`image-${project.id}`}
                            /* pb-4, not 0 and not the full label height. Centred on the
                     box the mark crowds the name; centred on the free space
                     above the labels it reads high, because the label row is
                     light text and carries less visual weight than its height
                     suggests. Measured on a 144px plate: ink lands 40 from the
                     top and 32 clear of the text. */
                            className="@container absolute inset-0 flex items-center justify-center pb-4"
                            transition={closeTransition}
                          >
                            <div className="bg-grid-pattern pointer-events-none absolute inset-0 z-0 [mask-image:linear-gradient(to_top,black_50%,transparent_100%)] opacity-30" />
                            {project.imageUrl ? (
                              <ProjectLogo
                                projectId={project.id}
                                theme={resolvedTheme}
                                alt={project.title}
                                playing={hoveredId === project.id}
                                className={`relative z-10 ${ICON_SIZES[project.iconSize || "normal"].grid}`}
                              />
                            ) : (
                              /* No mark yet — the bare id stands in for one. No box
                       around it: a dashed outline reads as a border treatment
                       on this plate, and the plate already has one. */
                              <span className="relative z-10 flex h-12 w-12 items-center justify-center">
                                <span className="text-foreground/30 group-hover:text-foreground/60 font-mono text-[0.625rem] transition-colors motion-reduce:transition-none">
                                  {project.id}
                                </span>
                              </span>
                            )}

                            <motion.h3
                              layoutId={`title-${project.id}`}
                              className={`text-accent absolute left-3 z-10 font-serif leading-none ${section.name}`}
                              transition={closeTransition}
                            >
                              {project.title}
                            </motion.h3>
                            <motion.p
                              layoutId={`type-${project.id}`}
                              /* invisible, not hidden: this tag is the modal tag's
                         layoutId source. display:none leaves Motion no rect
                         to morph from, so on narrow plates (phones) the
                         modal's tag flew in from a garbage position.
                         visibility keeps the measurable box at the plate
                         corner — same look (it's absolute), real origin. */
                              className={`text-foreground/40 absolute right-3 z-10 font-mono text-[0.625rem] tracking-wide @max-[11rem]:invisible ${section.tag}`}
                              transition={closeTransition}
                            >
                              {project.type}
                            </motion.p>
                          </motion.div>
                        </motion.button>

                        {/* External link — sibling of the button, above it. Revealed by
                    hovering anywhere on the cell or focusing either control.
                    Its own corner, well clear of the plate's labels and of the
                    middle, where the eye aims to open the card. */}
                        {primaryUrl && (
                          <div
                            className="group-keyboard:opacity-100 absolute top-3 right-3 z-10 leading-none opacity-0 transition-opacity group-hover:opacity-100 motion-reduce:transition-none"
                            style={t}
                          >
                            {/* The modal's arrow shares this layoutId and is the same
                        size, so opening a card carries the mark from this corner
                        to the modal's opposite one — a translate, no scaling. */}
                            <motion.a
                              layoutId={`link-${project.id}`}
                              href={primaryUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-accent hover:text-tertiary flex items-center leading-none transition-colors motion-reduce:transition-none"
                              style={tFast}
                              transition={closeTransition}
                              aria-label={`Open ${project.title} in new tab`}
                            >
                              <ArrowUpRight size={ICON_CONFIG.sizes.md} />
                            </motion.a>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </Panel>
        </Fragment>
      ))}
    </>
  );
}
