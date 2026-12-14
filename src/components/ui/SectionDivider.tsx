interface SectionDividerProps {
  variant?: "dashed" | "grid" | "grid-broken";
}

const HORIZONTAL_ACCENT_MASK =
  "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.15) 12.5%, rgba(0,0,0,0.40) 37.5%, rgba(0,0,0,0.60) 50%, rgba(0,0,0,0.40) 62.5%, rgba(0,0,0,0.15) 87.5%, transparent 100%)";

function DividerAccent() {
  return (
    // top-px: the divider's first row is the boundary hairline the panel above
    // draws, not band interior. Washing it too made the top rule read heavier
    // than the bottom one where the mask peaks, at mid-span.
    <div
      className="bg-accent/20 pointer-events-none absolute inset-x-0 top-px bottom-0"
      style={{
        maskImage: HORIZONTAL_ACCENT_MASK,
        WebkitMaskImage: HORIZONTAL_ACCENT_MASK,
      }}
    />
  );
}

export default function SectionDivider({ variant = "dashed" }: SectionDividerProps) {
  if (variant === "grid") {
    /* suppressHydrationWarning: ProjectGrid's island holds one of these, and
       public/edge-glow.js marks the shell data-edge-glow-bound before the
       island hydrates, so the server HTML and the DOM differ on purpose. */
    return (
      <div
        className="edge-glow-shell edge-glow-shell-horizontal relative h-4"
        suppressHydrationWarning
      >
        <DividerAccent />
        {/* Transparent glow strips overlapping the adjacent Panels' own
            full-bleed hairlines — the divider draws no lines of its own. Both
            hairlines sit on the pixel after their boundary, so the one above
            lands in this box's first row and the one below just outside it. */}
        <div
          className="edge-glow-line absolute right-[-9999px] left-[-9999px] z-10 h-px"
          style={{ top: "0px" }}
          aria-hidden="true"
        />
        <div
          className="edge-glow-line absolute right-[-9999px] left-[-9999px] z-10 h-px"
          style={{ bottom: "-1px" }}
          aria-hidden="true"
        />
        <div className="divider-grid absolute inset-x-0" style={{ top: "1px", bottom: "1px" }} />
      </div>
    );
  }

  if (variant === "grid-broken") {
    return (
      <div className="edge-glow-shell edge-glow-shell-horizontal relative h-4">
        <DividerAccent />
        <div
          className="edge-glow-line absolute right-[-9999px] left-[-9999px] z-10 h-px"
          style={{ top: "0px" }}
          aria-hidden="true"
        />
        <div
          className="edge-glow-line absolute right-[-9999px] left-[-9999px] z-10 h-px"
          style={{ bottom: "-1px" }}
          aria-hidden="true"
        />
        <div
          className="divider-grid-broken absolute inset-x-0"
          style={{ top: "1px", bottom: "1px" }}
        />
      </div>
    );
  }

  return (
    <div className="edge-glow-shell edge-glow-shell-horizontal bg-card relative h-4">
      <DividerAccent />
      {/* Glow strips overlapping the adjacent Panels' hairlines — the
          interior dashed lines stay static; only real enclosing edges glow. */}
      <div
        className="edge-glow-line absolute right-[-9999px] left-[-9999px] z-10 h-px"
        style={{ top: "0px" }}
        aria-hidden="true"
      />
      <div
        className="edge-glow-line absolute right-[-9999px] left-[-9999px] z-10 h-px"
        style={{ bottom: "-1px" }}
        aria-hidden="true"
      />
      <div
        className="border-accent/20 absolute right-0 left-0 border-b border-dashed"
        style={{
          top: "50%",
          transform: "translateY(-4px)",
        }}
      />
      <div
        className="border-accent/20 absolute right-0 left-0 border-b border-dashed"
        style={{
          top: "50%",
          transform: "translateY(0px)",
        }}
      />
      <div
        className="border-accent/20 absolute right-0 left-0 border-b border-dashed"
        style={{
          top: "50%",
          transform: "translateY(4px)",
        }}
      />
    </div>
  );
}
