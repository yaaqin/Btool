"use client";

import { useState } from "react";

const MD_PATH = "/linkedin-seo-infra.md";

// CTA for devs who want a coding agent to implement the infra: copy the
// agent-ready Markdown, download it, or point the agent at the .md URL.
// `compact` is the slim strip used at the top of the page; the full card sits
// after the checklist.
export function AgentMarkdownCta({
  markdown,
  compact = false,
}: {
  markdown: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState<"md" | "url" | null>(null);

  async function copy(kind: "md" | "url") {
    try {
      const text = kind === "md" ? markdown : `${window.location.origin}${MD_PATH}`;
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // Clipboard blocked (permissions / insecure context): the download
      // link and the preview below still work.
    }
  }

  const buttons = (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => copy("md")}
        className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
      >
        {copied === "md" ? "Tersalin ✓" : "Salin Markdown"}
      </button>
      <a
        href={MD_PATH}
        download="linkedin-seo-infra.md"
        className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
      >
        Unduh .md
      </a>
      {!compact && (
        <button
          type="button"
          onClick={() => copy("url")}
          className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
        >
          {copied === "url" ? "URL tersalin ✓" : "Salin URL .md"}
        </button>
      )}
    </div>
  );

  if (compact) {
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">
          <span className="font-semibold">Mau langsung diterapkan pakai coding agent?</span>{" "}
          <span className="text-muted-foreground">Salin versi Markdown halaman ini.</span>
        </p>
        {buttons}
      </div>
    );
  }

  const lineCount = markdown.split("\n").length;

  return (
    <div className="overflow-hidden rounded-2xl border border-primary/30 bg-card shadow-sm">
      <div className="flex flex-col gap-4 bg-primary/5 p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Untuk developer</p>
          <h3 className="mt-1 text-lg font-semibold">Terapkan infra ini dengan coding agent</h3>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Versi Markdown berisi instruksi untuk agent, requirement R1–R10, contoh kode, dan
            checklist penerimaan. Tempel ke agent di repo kamu, lalu minta:
          </p>
        </div>
        <code className="w-fit rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs">
          Terapkan spesifikasi LinkedIn SEO Infra ini di project ini.
        </code>
        {buttons}
      </div>
      <details className="group border-t border-border/60">
        <summary className="cursor-pointer px-6 py-3 text-xs font-semibold text-muted-foreground hover:text-foreground">
          Lihat isi Markdown ({lineCount} baris)
        </summary>
        <pre className="max-h-[28rem] overflow-auto border-t border-border/60 bg-muted/40 p-6 font-mono text-xs leading-relaxed">
          {markdown}
        </pre>
      </details>
    </div>
  );
}
