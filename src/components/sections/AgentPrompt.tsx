import { useEffect, useRef, useState } from "react";
import { CSS_TRANSITIONS } from "@/lib/config/animation";

const fade = CSS_TRANSITIONS.fade;

interface AgentPromptProps {
  prompt: string;
  /** Names the block in the toast, e.g. the project's title. */
  label: string;
  /** The header band's text. */
  heading?: string;
  /** The copy button's accessible name. */
  copyLabel?: string;
  /** What the toast says was copied, and what to do with it. */
  copied?: { title: string; hint: string };
  /** A same-origin file offered beside the copy button. */
  download?: { href: string; filename: string };
  onHover?: () => void;
  onCopy?: () => void;
}

/* A prompt the reader pastes into their coding agent. Drawn like a blog code
   block (public/codeblock-copy.js + pre.astro-code): a mono header band over
   a muted well, the same copy glyph swapping to a check, the same toast. It
   wraps instead of scrolling, because a prompt is prose and nothing here
   truncates. */
export default function AgentPrompt({
  prompt,
  label,
  heading = "Copy to your agent",
  copyLabel = "Copy prompt",
  copied: copiedToast = { title: "Copied prompt", hint: "paste it into your agent" },
  download,
  onHover,
  onCopy,
}: AgentPromptProps) {
  const [copied, setCopied] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timeout.current), []);

  function copy() {
    onCopy?.();
    navigator.clipboard.writeText(prompt).then(() => {
      document.dispatchEvent(
        new CustomEvent("toast", {
          detail: { title: copiedToast.title, description: `${label} · ${copiedToast.hint}` },
        }),
      );
      setCopied(true);
      clearTimeout(timeout.current);
      timeout.current = setTimeout(() => setCopied(false), 2000);
    });
  }

  const swap =
    "absolute inset-0 inline-flex items-center justify-center transition-[transform,opacity,filter] motion-reduce:transition-none";

  return (
    <div className="border-accent/15 bg-muted mb-4 border border-dashed">
      <div className="border-accent/20 flex h-10 items-center justify-between border-b border-dashed pl-4 font-mono text-xs tracking-wider">
        <span className="text-accent/50">{heading}</span>
        <div className="flex">
          {download && (
            <a
              href={download.href}
              download={download.filename}
              onMouseEnter={onHover}
              onClick={onCopy}
              aria-label={`Download ${download.filename}`}
              className="text-accent/40 hover:text-tertiary flex h-10 w-10 shrink-0 items-center justify-center transition-[color,transform] active:scale-[0.96] motion-reduce:transition-none"
              style={CSS_TRANSITIONS.hover}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3v12" />
                <path d="m7 10 5 5 5-5" />
                <path d="M5 21h14" />
              </svg>
            </a>
          )}
          <button
            type="button"
            onClick={copy}
            onMouseEnter={onHover}
            aria-label={copied ? "Copied" : copyLabel}
            className="text-accent/40 hover:text-tertiary flex h-10 w-10 shrink-0 items-center justify-center transition-[color,transform] active:scale-[0.96] motion-reduce:transition-none"
            style={CSS_TRANSITIONS.hover}
          >
            <span className="relative h-4 w-4">
              <span
                className={`${swap} ${copied ? "scale-25 opacity-0 blur-xs" : "scale-100 opacity-100 blur-none"}`}
                style={fade}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="14" height="14" x="8" y="8" rx="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
              </span>
              <span
                className={`${swap} ${copied ? "scale-100 opacity-100 blur-none" : "scale-25 opacity-0 blur-xs"}`}
                style={fade}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
            </span>
          </button>
        </div>
      </div>
      <pre className="text-foreground/80 p-4 font-mono text-[0.8125rem] leading-6 wrap-anywhere whitespace-pre-wrap">
        {prompt}
      </pre>
    </div>
  );
}
