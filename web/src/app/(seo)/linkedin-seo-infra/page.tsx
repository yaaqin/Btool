import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  blueprint,
  checklist,
  dontCopy,
  fallbackTiers,
  jsonLdCode,
  linkGraph,
  meta,
  observations,
  robotsCode,
  surfaces,
  thesis,
  titleBuilderCode,
  type Source,
} from "@/content/linkedin-seo-infra";
import { AgentMarkdownCta } from "@/components/linkedin-seo-infra/agent-markdown-cta";
import { buildLinkedinSeoInfraMarkdown } from "@/lib/linkedin-seo-infra-markdown";

export const metadata: Metadata = {
  title: "LinkedIn SEO Infra",
  description:
    "Kenapa profil LinkedIn, bahkan yang kosong, selalu muncul paling atas untuk pencarian nama, dan blueprint teknis untuk membangun infrastruktur SEO yang sama di website lain.",
};

const SECTIONS = [
  { id: "inti", label: "Intinya" },
  { id: "temuan", label: "Yang teramati" },
  { id: "dua-permukaan", label: "Dua permukaan" },
  { id: "fallback", label: "Template fallback" },
  { id: "link", label: "Jaring link" },
  { id: "blueprint", label: "Blueprint" },
  { id: "kode", label: "Contoh kode" },
  { id: "jangan-ditiru", label: "Jangan ditiru" },
  { id: "checklist", label: "Checklist" },
  { id: "untuk-agent", label: "Markdown untuk agent" },
];

export default function LinkedinSeoInfraPage() {
  const markdown = buildLinkedinSeoInfraMarkdown();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-12">
      <header className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-warning-bg px-2.5 py-1 font-medium text-warning">
            {meta.status}
          </span>
          <span className="text-muted-foreground">{meta.date}</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{meta.title}</h1>
        <p className="max-w-3xl text-muted-foreground sm:text-lg">{meta.lead}</p>
        <nav aria-label="Isi halaman" className="flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {s.label}
            </a>
          ))}
        </nav>
        <AgentMarkdownCta markdown={markdown} compact />
      </header>

      <Section
        id="inti"
        eyebrow="Intinya"
        title="Profil kosong tetap juara karena nama selalu ada, dan nama ada di mana-mana"
      >
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4 text-sm shadow-sm">
          <span className="rounded-full border border-border px-3.5 py-2">🔍 {thesis.query}</span>
          <span className="text-muted-foreground">cocok persis dengan</span>
          {["URL", "<title>", "H1", "JSON-LD name"].map((t) => (
            <code key={t} className="rounded-md bg-primary/10 px-2 py-1 font-mono text-xs text-primary">
              {t}
            </code>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {thesis.points.map((p, i) => (
            <Card key={p.title}>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {i + 1}
              </span>
              <h3 className="mt-3 text-sm font-semibold">{p.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.body}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section
        id="temuan"
        eyebrow="Yang teramati"
        title="Apa yang terlihat saat membedah halaman profil LinkedIn"
        intro="Diamati lewat browser: profil dengan data minim, profil dengan custom URL, profil tokoh publik, halaman pengaturan profil publik, direktori nama, dan robots.txt."
      >
        <Card flush>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead>
                <tr className="border-b border-border/60 bg-muted/50 text-xs text-muted-foreground">
                  <th className="px-5 py-3 font-semibold">Area</th>
                  <th className="px-5 py-3 font-semibold">Temuan</th>
                  <th className="px-5 py-3 font-semibold">Sumber</th>
                </tr>
              </thead>
              <tbody>
                {observations.map((row) => (
                  <tr key={row.area} className="border-b border-border/60 align-top last:border-b-0">
                    <td className="px-5 py-3 font-medium">{row.area}</td>
                    <td className="px-5 py-3">
                      <span className="font-mono text-xs">{row.finding}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">{row.detail}</span>
                    </td>
                    <td className="px-5 py-3">
                      <SourceBadge source={row.source} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </Section>

      <Section
        id="dua-permukaan"
        eyebrow="Dua permukaan"
        title="Satu URL, tiga perlakuan tergantung siapa yang datang"
        intro="Kuncinya: halaman yang dilihat Google bukan halaman yang dipakai member. Masing-masing dioptimalkan untuk tugasnya sendiri."
      >
        <div className="mb-4 rounded-2xl border border-border bg-card p-4 text-center font-mono text-sm shadow-sm">
          GET /in/<span className="text-primary">{"{vanity}"}</span>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {surfaces.map((s) => (
            <Card key={s.who} tone={s.tone}>
              <h3 className="text-sm font-semibold">{s.who}</h3>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span aria-hidden className="text-foreground">·</span>
                    {p}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </Section>

      <Section
        id="fallback"
        eyebrow="Template fallback"
        title="Semakin sedikit data, semakin pendek, tapi tidak pernah kosong"
        intro="Ilustrasi dengan nama dan brand fiktif. Baris pertama adalah lantai yang dijamin dicapai setiap profil."
      >
        <Card flush>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead>
                <tr className="border-b border-border/60 bg-muted/50 text-xs text-muted-foreground">
                  <th className="px-5 py-3 font-semibold">Data yang diisi user</th>
                  <th className="px-5 py-3 font-semibold">Title</th>
                  <th className="px-5 py-3 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody>
                {fallbackTiers.map((row, i) => (
                  <tr key={row.data} className="border-b border-border/60 align-top last:border-b-0">
                    <td className="px-5 py-3 font-medium">
                      {row.data}
                      {i === 0 && (
                        <span className="mt-1 block text-xs font-normal text-primary">lantai</span>
                      )}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs">{row.title}</td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">{row.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </Section>

      <Section
        id="link"
        eyebrow="Jaring link"
        title="Setiap profil punya banyak pintu masuk"
        intro="Google menemukan halaman dengan mengikuti link. Profil yang baru dibuat langsung tertaut dari beberapa arah, jadi cepat ditemukan tanpa menunggu sitemap."
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <Card>
            <div className="font-mono text-xs">
              <HubNode label="Halaman perusahaan" tone="muted">
                <HubNode label="/in/budi-santoso-a1b2c3" leaf="profil kosong">
                  <HubNode label="/in/sari-dewi" leaf="“orang lain juga melihat”" />
                  <HubNode label="/company/pt-contoh" />
                </HubNode>
              </HubNode>
              <div className="mt-3">
                <HubNode label="/dir/budi/santoso" tone="muted">
                  <HubNode label="/in/budi-santoso-a1b2c3" />
                  <HubNode label="/in/budisantoso" />
                  <HubNode label="/in/budi-santoso-9f8e7d" />
                </HubNode>
              </div>
            </div>
          </Card>
          <div className="grid gap-4 sm:grid-cols-2">
            {linkGraph.map((item) => (
              <Card key={item.node}>
                <h3 className="text-sm font-semibold">{item.node}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </Section>

      <Section
        id="blueprint"
        eyebrow="Blueprint"
        title="Sepuluh keputusan untuk membangun infrastruktur yang sama"
        intro="Berlaku untuk website apa pun yang halamannya tentang entitas bernama: profil talenta, dokter, toko, properti, atau venue."
      >
        <ol className="grid gap-4 sm:grid-cols-2">
          {blueprint.map((b, i) => (
            <li key={b.title}>
              <Card>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <h3 className="mt-3 text-sm font-semibold">{b.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{b.body}</p>
                <p className="mt-3 border-t border-border/60 pt-3 text-xs">
                  <span className="font-semibold">Cara: </span>
                  <span className="text-muted-foreground">{b.how}</span>
                </p>
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="kode" eyebrow="Contoh kode" title="Tiga potongan yang jadi tulang punggungnya">
        <div className="flex flex-col gap-6">
          <CodeBlock label="Builder title & description dengan fallback (TypeScript)" code={titleBuilderCode} />
          <div className="grid gap-6 lg:grid-cols-2">
            <CodeBlock label="JSON-LD untuk halaman profil" code={jsonLdCode} />
            <CodeBlock label="robots.txt untuk situs biasa" code={robotsCode} />
          </div>
        </div>
      </Section>

      <Section
        id="jangan-ditiru"
        eyebrow="Jangan ditiru mentah-mentah"
        title="Bagian yang hanya masuk akal di skala LinkedIn"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          {dontCopy.map((item) => (
            <Card key={item.title}>
              <h3 className="text-sm font-semibold">
                <span className="text-warning">⚠</span> {item.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="checklist" eyebrow="Checklist" title="Sebelum halaman profil dirilis">
        <Card flush>
          <ul className="divide-y divide-border/60">
            {checklist.map((c) => (
              <li key={c} className="flex gap-3 px-5 py-3 text-sm">
                <span aria-hidden className="text-success">✓</span>
                {c}
              </li>
            ))}
          </ul>
        </Card>
        <p className="mt-6 text-xs text-muted-foreground">{meta.note}</p>
      </Section>

      <section id="untuk-agent" className="scroll-mt-24">
        <AgentMarkdownCta markdown={markdown} />
      </section>
    </div>
  );
}

function SourceBadge({ source }: { source: Source }) {
  return source === "observed" ? (
    <span className="whitespace-nowrap rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
      Teramati
    </span>
  ) : (
    <span className="whitespace-nowrap rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
      Pola umum
    </span>
  );
}

function CodeBlock({ label, code }: { label: string; code: string }) {
  return (
    <Card flush>
      <p className="border-b border-border/60 bg-muted/50 px-5 py-2.5 text-xs font-semibold text-muted-foreground">
        {label}
      </p>
      <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </Card>
  );
}

function Section({
  id,
  eyebrow,
  title,
  intro,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>
      <h2 className="mt-1 max-w-3xl text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
      {intro && <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

const CARD_TONES = {
  default: "border-border",
  critical: "border-critical/30",
  success: "border-success/30",
} as const;

function Card({
  children,
  tone = "default",
  flush = false,
}: {
  children: ReactNode;
  tone?: keyof typeof CARD_TONES;
  flush?: boolean;
}) {
  return (
    <div
      className={`h-full overflow-hidden rounded-2xl border bg-card shadow-sm ${CARD_TONES[tone]} ${
        flush ? "" : "p-5"
      }`}
    >
      {children}
    </div>
  );
}

function HubNode({
  label,
  leaf,
  tone,
  children,
}: {
  label: string;
  leaf?: string;
  tone?: "muted";
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-md px-2 py-1 ${
            tone === "muted" ? "bg-muted" : "bg-primary/10 text-primary"
          }`}
        >
          {label}
        </span>
        {leaf && <span className="text-muted-foreground">→ {leaf}</span>}
      </span>
      {children && (
        <div className="ml-3 flex flex-col gap-1.5 border-l border-border pl-4">{children}</div>
      )}
    </div>
  );
}
