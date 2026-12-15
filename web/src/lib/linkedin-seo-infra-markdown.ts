// Builds the agent-ready Markdown version of /linkedin-seo-infra from the same
// content the page renders, so the page and the .md never drift apart. Served
// at /linkedin-seo-infra.md and copied by the page's CTA.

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
} from "@/content/linkedin-seo-infra";

const SOURCE_LABEL = { observed: "Teramati", pattern: "Pola umum" } as const;

// Pipes and line breaks would break a Markdown table cell.
function cell(text: string) {
  return text.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function fence(lang: string, code: string) {
  return ["```" + lang, code, "```"].join("\n");
}

export function buildLinkedinSeoInfraMarkdown(pageUrl?: string) {
  const lines: string[] = [];
  const push = (...l: string[]) => lines.push(...l);

  push(
    `# ${meta.title} — spesifikasi implementasi`,
    "",
    `> ${meta.lead}`,
    "",
    ...(pageUrl ? [`Sumber: ${pageUrl}`, ""] : []),
    "## Instruksi untuk agent",
    "",
    "Kamu diminta menerapkan infrastruktur SEO halaman entitas (profil orang, toko, dokter, properti, dan sejenisnya) di project ini, mengikuti pola yang membuat profil LinkedIn selalu muncul teratas untuk pencarian nama.",
    "",
    "1. Pelajari stack project dulu: framework, cara render (SSR/CSR), routing, model data entitas, dan cara metadata ditulis sekarang. Ikuti konvensi yang sudah ada.",
    "2. Tentukan **entitas** dan **field lantai**-nya (field yang dijamin ada dan sama persis dengan query utama, misalnya `name`). Kalau tidak jelas dari kode, tanyakan ke user sebelum menulis kode.",
    "3. Kerjakan requirement R1–R10 di bawah sesuai urutan. Lewati yang tidak relevan dan sebutkan alasannya.",
    "4. Jangan menerapkan hal di bagian “Jangan ditiru” kecuali user memintanya secara eksplisit.",
    "5. Ganti semua nama fiktif (`Brand`, `example.com`, `Budi Santoso`, `/in/`, `/dir/`) dengan nama dan path project ini.",
    "6. Selesai kalau semua item di “Checklist penerimaan” terpenuhi. Laporkan item yang belum dan alasannya.",
    "",
    "## Kenapa ini berhasil",
    "",
  );
  for (const p of thesis.points) push(`- **${p.title}.** ${p.body}`);

  push(
    "",
    "## Arsitektur: satu URL, tiga perlakuan",
    "",
  );
  for (const s of surfaces) {
    push(`### ${s.who}`, "");
    for (const p of s.points) push(`- ${p}`);
    push("");
  }

  push("## Requirement", "");
  blueprint.forEach((b, i) => {
    push(`### R${i + 1}. ${b.title}`, "", b.body, "", `**Cara:** ${b.how}`, "");
  });

  push(
    "## Template fallback",
    "",
    "Baris pertama adalah lantai yang dijamin dicapai setiap halaman. Field kosong dibuang beserta separatornya.",
    "",
    "| Data yang diisi user | Title | Description |",
    "| --- | --- | --- |",
  );
  for (const t of fallbackTiers) {
    push(`| ${cell(t.data)} | \`${cell(t.title)}\` | ${cell(t.description)} |`);
  }

  push(
    "",
    "## Contoh kode",
    "",
    "### Builder title & description",
    "",
    fence("ts", titleBuilderCode),
    "",
    "### JSON-LD ProfilePage + Person",
    "",
    "Hanya tulis properti yang benar-benar terisi.",
    "",
    fence("json", jsonLdCode),
    "",
    "### robots.txt",
    "",
    fence("txt", robotsCode),
    "",
    "## Jaring link internal",
    "",
  );
  for (const l of linkGraph) push(`- **${l.node}:** ${l.body}`);

  push("", "## Jangan ditiru", "");
  for (const d of dontCopy) push(`- **${d.title}.** ${d.body}`);

  push("", "## Checklist penerimaan", "");
  for (const c of checklist) push(`- [ ] ${c}`);

  push(
    "",
    "## Lampiran: temuan pada LinkedIn",
    "",
    "Konteks saja, bukan requirement.",
    "",
    "| Area | Temuan | Detail | Sumber |",
    "| --- | --- | --- | --- |",
  );
  for (const o of observations) {
    push(`| ${cell(o.area)} | ${cell(o.finding)} | ${cell(o.detail)} | ${SOURCE_LABEL[o.source]} |`);
  }

  push("", `_${meta.note}_`, "");
  return lines.join("\n");
}
