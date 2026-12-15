// Content for /linkedin-seo-infra — how LinkedIn's profile pages are built for search,
// and a blueprint for building the same infrastructure on any site whose pages
// are about people or other named entities. Kept as data so wording can change
// without touching the layout.
//
// Every claim is tagged with where it came from:
//   "observed" — seen directly in a browser session on 15 December 2026
//   "pattern"  — widely documented behaviour that this session could not
//                verify itself (the signed-out HTML answers automated
//                requests with HTTP 999, so it was not fetched)
//
// Indonesian only, like /astra-otoshop: the audience is Indonesian-speaking
// product and engineering teams.

export type Source = "observed" | "pattern";

export const meta = {
  status: "Riset · rekomendasi arsitektur",
  date: "15 Desember 2026",
  title: "LinkedIn SEO Infra",
  lead: "Ketik nama seseorang di Google, hasil teratas hampir selalu profil LinkedIn-nya, termasuk profil yang bio-nya kosong. Itu bukan keberuntungan, tapi hasil arsitektur: setiap halaman profil dijamin punya satu data yang persis sama dengan apa yang dicari orang, yaitu nama. Halaman ini membedah arsitektur itu, lalu menurunkannya jadi blueprint yang bisa dipakai website lain.",
  note: "Temuan bertanda “Teramati” dilihat langsung lewat browser pada 15 Desember 2026. Temuan bertanda “Pola umum” adalah perilaku yang terdokumentasi luas tapi belum diverifikasi di sesi ini, karena HTML versi tamu menolak request otomatis (HTTP 999). Perilaku LinkedIn bisa berubah sewaktu-waktu.",
};

// The one-line answer, shown as the first section.
export const thesis = {
  query: "nama lengkap seseorang",
  points: [
    {
      title: "Nama adalah satu-satunya field wajib",
      body: "Di pengaturan profil publik, blok “Basic (required)” berisi nama, jumlah koneksi, follower, dan region. User tidak bisa menyembunyikannya selama profil publik aktif.",
    },
    {
      title: "Nama ditaruh di semua sinyal terkuat",
      body: "URL (/in/nama), <title>, H1, dan structured data semuanya memuat nama. Query nama orang cocok persis di empat tempat sekaligus.",
    },
    {
      title: "Persaingannya hampir tidak ada",
      body: "Hanya sedikit halaman di internet yang dibuat khusus tentang satu orang biasa. Ditambah otoritas domain LinkedIn dan link internal yang padat, profil kosong pun menang.",
    },
  ],
};

export const observations: {
  area: string;
  finding: string;
  detail: string;
  source: Source;
}[] = [
  {
    area: "Custom URL",
    finding: "/in/{vanity}, default otomatis {nama-depan}-{nama-belakang}-{angka}",
    detail: "Profil baru langsung punya slug dari nama plus angka unik. Nama yang bentrok diberi suffix (misalnya varian berakhiran -30668b256), dan user bisa menggantinya dengan vanity pendek.",
    source: "observed",
  },
  {
    area: "Alias URL",
    finding: "/in/me mengarah ke URL kanonik profil sendiri",
    detail: "Ada satu alias stabil yang selalu di-redirect ke slug kanonik, jadi tidak ada dua URL yang hidup untuk satu profil.",
    source: "observed",
  },
  {
    area: "Subdomain negara",
    finding: "Link profil publik memakai id.linkedin.com/in/…",
    detail: "Halaman pengaturan menautkan profil publik ke subdomain sesuai negara user. Member yang login di-redirect balik ke www.",
    source: "observed",
  },
  {
    area: "Visibilitas",
    finding: "Basic (required) selalu tampil, field lain bisa diatur per bagian",
    detail: "Headline, pengalaman saat ini, dan pengalaman sebelumnya punya toggle Allow masing-masing. Opsi “Public” menyebut secara eksplisit bahwa profil bisa muncul di hasil Google dan Bing.",
    source: "observed",
  },
  {
    area: "Title (member)",
    finding: "“{Nama} | LinkedIn”, baik untuk profil lengkap maupun kosong",
    detail: "Profil tokoh besar dan profil yang hampir kosong memakai format title yang identik. Isinya hanya nama dan brand, tanpa headline.",
    source: "observed",
  },
  {
    area: "Dua permukaan",
    finding: "Tampilan member adalah app shell: tanpa H1 di awal, tanpa JSON-LD",
    detail: "Versi yang dirender untuk member yang login tidak membawa structured data. Permukaan untuk mesin pencari adalah halaman tamu yang terpisah.",
    source: "observed",
  },
  {
    area: "Proteksi bot",
    finding: "Request tanpa cookie dari klien tak dikenal dijawab HTTP 999",
    detail: "Kode non-standar yang menolak scraper. Crawler mesin pencari yang diizinkan tetap mendapat HTML penuh.",
    source: "observed",
  },
  {
    area: "robots.txt",
    finding: "User-agent: * → Disallow: /, lalu bot dipilih satu per satu",
    detail: "Lebih dari 80 user-agent didaftarkan secara eksplisit. Googlebot punya 111 aturan Disallow, tapi /in/ dan /pub/dir/ tidak ditutup. /profile/view, /search*, dan /authwall ditutup. Tidak ada baris Sitemap.",
    source: "observed",
  },
  {
    area: "Direktori nama",
    finding: "/pub/dir/{depan}/{belakang} untuk member → /search/results/people/?origin=SEO_PSERP",
    detail: "URL direktori yang sama melayani tamu dan crawler dengan halaman “People SERP” yang bisa diindex, sedangkan member diteruskan ke pencarian internal (yang di-disallow untuk crawler).",
    source: "observed",
  },
  {
    area: "Link internal",
    finding: "Satu profil menautkan 17–23 profil lain plus halaman perusahaan",
    detail: "Lewat “People you may know” dan “You might like”, ditambah link ke /company/… dari riwayat kerja.",
    source: "observed",
  },
  {
    area: "Title (tamu)",
    finding: "“{Nama} - {Perusahaan / headline} | LinkedIn”",
    detail: "Versi untuk mesin pencari menambahkan konteks jika ada, lalu runtuh ke “{Nama} | LinkedIn” jika kosong.",
    source: "pattern",
  },
  {
    area: "Description (tamu)",
    finding: "Dirakit dari field: Experience · Education · Location · koneksi",
    detail: "Selalu ada kalimat cadangan generik, jadi meta description tidak pernah kosong.",
    source: "pattern",
  },
  {
    area: "Structured data",
    finding: "JSON-LD ProfilePage dengan mainEntity Person",
    detail: "name, jobTitle, worksFor, alumniOf, address, image, dan sameAs. Field kosong tidak ditulis.",
    source: "pattern",
  },
];

// Two surfaces behind one URL.
export const surfaces = [
  {
    who: "Tamu & crawler yang diizinkan",
    tone: "success" as const,
    points: [
      "HTML lengkap dari server (SSR), langsung terbaca tanpa JavaScript",
      "Title, description, canonical, hreflang, Open Graph, dan JSON-LD",
      "Hanya field yang diizinkan user di pengaturan visibilitas",
      "Ajakan “Join to view profile” untuk konversi",
    ],
  },
  {
    who: "Member yang login",
    tone: "default" as const,
    points: [
      "App shell client-side, dioptimalkan untuk interaksi",
      "Title sederhana “{Nama} | LinkedIn”",
      "Data lengkap sesuai jaringan dan izin",
      "Halaman SEO seperti /pub/dir di-redirect ke fitur app",
    ],
  },
  {
    who: "Klien tak dikenal",
    tone: "critical" as const,
    points: [
      "HTTP 999 untuk request otomatis",
      "robots.txt: Disallow: / untuk semua yang tidak didaftar",
      "Bot pelatihan AI ditolak lewat entri khusus",
    ],
  },
];

// Template with graceful fallback: each tier is what the page looks like with
// less data. The first row is the floor every profile is guaranteed to reach.
export const fallbackTiers = [
  {
    data: "Nama saja",
    title: "Budi Santoso | Brand",
    description: "Lihat profil Budi Santoso di Brand, komunitas profesional dengan 1 juta anggota.",
  },
  {
    data: "Nama + kota",
    title: "Budi Santoso | Brand",
    description: "Lokasi: Jakarta · Lihat profil Budi Santoso di Brand, komunitas profesional …",
  },
  {
    data: "Nama + pekerjaan",
    title: "Budi Santoso - PT Contoh | Brand",
    description: "Pengalaman: PT Contoh · Lokasi: Jakarta · 500+ koneksi. Lihat profil Budi Santoso …",
  },
  {
    data: "Profil lengkap",
    title: "Budi Santoso - Backend Engineer - PT Contoh | Brand",
    description: "Backend Engineer di PT Contoh. Pengalaman: PT Contoh · Pendidikan: Universitas Contoh · Lokasi: Jakarta …",
  },
];

export const titleBuilderCode = `// Satu fungsi, semua level kelengkapan data.
// Nama adalah lantai: halaman tidak pernah turun di bawahnya.
export function profileTitle(p: Profile, brand = "Brand") {
  const parts = [p.name, p.headline, p.currentCompany]
    .map((s) => s?.trim())
    .filter(Boolean);              // buang yang kosong, bukan separator-nya
  return \`\${dedupe(parts).join(" - ")} | \${brand}\`;
}

export function profileDescription(p: Profile) {
  const facts = [
    p.currentCompany && \`Pengalaman: \${p.currentCompany}\`,
    p.school && \`Pendidikan: \${p.school}\`,
    p.city && \`Lokasi: \${p.city}\`,
    p.connections > 0 && \`\${formatCount(p.connections)} koneksi\`,
  ].filter(Boolean);
  // Kalimat cadangan selalu ada, jadi description tidak pernah kosong.
  const tail = \`Lihat profil \${p.name} di Brand.\`;
  return [facts.join(" · "), tail].filter(Boolean).join(". ");
}`;

export const jsonLdCode = `{
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "dateCreated": "2024-03-01T08:00:00+07:00",
  "dateModified": "2026-12-01T10:12:00+07:00",
  "mainEntity": {
    "@type": "Person",
    "name": "Budi Santoso",
    "alternateName": "budisantoso",
    "jobTitle": "Backend Engineer",
    "worksFor": { "@type": "Organization", "name": "PT Contoh" },
    "address": { "@type": "PostalAddress", "addressLocality": "Jakarta" },
    "image": "https://cdn.example.com/u/budi.jpg",
    "sameAs": ["https://github.com/budisantoso"],
    "url": "https://example.com/in/budisantoso"
  }
}`;

export const robotsCode = `# Halaman entitas dan direktori: buka
User-agent: *
Allow: /in/
Allow: /dir/
# Pencarian internal, ID lama, dan app: tutup
Disallow: /search
Disallow: /profile/view
Disallow: /app/
Disallow: /authwall

Sitemap: https://example.com/sitemaps/profiles-index.xml`;

// The internal link graph: why every profile, even an empty one, is found.
export const linkGraph = [
  {
    node: "Direktori nama /dir/{depan}/{belakang}",
    body: "Menampung semua orang dengan nama sama, menautkan masing-masing profil, dan memecah ambiguitas nama.",
  },
  {
    node: "Halaman perusahaan & kampus",
    body: "Daftar karyawan dan alumni menautkan profil. Profil menautkan balik ke perusahaannya.",
  },
  {
    node: "Rekomendasi antar-profil",
    body: "“Orang lain juga melihat” di setiap profil membuat link silang yang padat, jadi profil baru cepat ditemukan crawler.",
  },
  {
    node: "Konten buatan user",
    body: "Post, artikel, dan komentar menautkan profil penulisnya, termasuk dari situs lain yang mengutip.",
  },
];

// The blueprint: what to build on any site with pages about named entities
// (people, clinics, shops, properties, venues).
export const blueprint: { title: string; body: string; how: string }[] = [
  {
    title: "Tentukan “lantai” setiap halaman",
    body: "Pilih satu field yang dijamin ada dan sama persis dengan query utama, misalnya nama orang, nama toko, atau nama dokter. Jadikan field itu wajib saat pendaftaran.",
    how: "Validasi di form signup. Kalau kosong, halaman tidak diterbitkan, bukan diterbitkan setengah jadi.",
  },
  {
    title: "URL yang membawa nama, bisa dikustom, dan stabil",
    body: "Slug otomatis {nama}-{id-pendek} saat dibuat, vanity opsional, dan satu alias internal (/in/me) yang di-redirect.",
    how: "Simpan riwayat slug. Slug lama di-301 ke slug baru, jangan dibuat 404.",
  },
  {
    title: "Template dengan fallback bertingkat",
    body: "Title dan description dirakit dari field yang ada. Field kosong dibuang beserta separatornya, dan selalu ada kalimat cadangan.",
    how: "Satu fungsi builder yang dites untuk setiap kombinasi field kosong.",
  },
  {
    title: "Pisahkan permukaan tamu dan permukaan app",
    body: "Versi tamu di-SSR, ringan, dan lengkap metadata-nya. Versi login boleh client-side penuh.",
    how: "Routing berdasarkan sesi di edge atau middleware. Canonical keduanya menunjuk URL yang sama.",
  },
  {
    title: "Structured data ProfilePage + Person",
    body: "Membantu Google memahami bahwa halaman ini tentang satu orang, termasuk nama alias dan akun lain miliknya.",
    how: "Hanya tulis properti yang benar-benar terisi. Jangan pakai string kosong atau placeholder.",
  },
  {
    title: "Direktori untuk nama yang bentrok",
    body: "Satu halaman per kombinasi nama yang menautkan semua pemiliknya. Halaman ini sekaligus jadi hub link internal.",
    how: "Index hanya kalau berisi ≥ 2 profil publik. Kalau cuma satu, 301 ke profil itu.",
  },
  {
    title: "Direktori di-index, pencarian internal tidak",
    body: "Halaman daftar dengan URL bersih boleh diindex. Hasil pencarian bebas (?q=) ditutup supaya tidak ada ribuan halaman tipis.",
    how: "Disallow /search di robots.txt, atau noindex, follow seperti aturan di SEO Dev.",
  },
  {
    title: "Kendali privasi = kendali indexing",
    body: "Saat user mematikan profil publik, halaman langsung noindex atau 404 untuk tamu. Field yang disembunyikan hilang dari HTML, bukan cuma disembunyikan dengan CSS.",
    how: "Satu flag visibilitas yang dibaca oleh renderer, sitemap, dan JSON-LD sekaligus.",
  },
  {
    title: "Sitemap per segmen",
    body: "Sitemap index yang dipecah per huruf atau per tanggal update, hanya berisi profil publik dengan lastmod yang jujur.",
    how: "Regenerasi bertahap dari event “profil berubah”, bukan full rebuild.",
  },
  {
    title: "Multi-bahasa lewat subdomain atau path negara",
    body: "Satu profil, satu canonical, dengan hreflang ke versi bahasa lain. Antarmukanya diterjemahkan, isinya tetap sama.",
    how: "Mulai dengan satu bahasa. Tambah hreflang hanya ketika antarmukanya benar-benar diterjemahkan.",
  },
];

export const dontCopy = [
  {
    title: "robots.txt yang whitelist-only",
    body: "LinkedIn bisa melakukannya karena mesin pencari besar aktif mencari kontennya. Situs baru yang menutup semua bot kecuali daftar tertentu berisiko kehilangan mesin pencari baru dan layanan preview link.",
  },
  {
    title: "Memblokir klien dengan kode 999",
    body: "Ini proteksi anti-scraping, bukan SEO. Kalau perlu, pakai 403 atau 429 standar dan verifikasi crawler lewat reverse DNS, bukan hanya user-agent.",
  },
  {
    title: "Authwall yang agresif",
    body: "Menutup konten di balik login setelah beberapa halaman cocok untuk jaringan sebesar LinkedIn. Untuk situs kecil, itu biasanya memotong traffic organik sendiri.",
  },
];

export const checklist = [
  "Field “lantai” (nama) wajib diisi dan tervalidasi",
  "Slug otomatis {nama}-{id}, vanity opsional, slug lama di-301",
  "Builder title & description dengan fallback, dites untuk semua field kosong",
  "Halaman tamu di-SSR, metadata ada di HTML mentah (cek di Crawler)",
  "JSON-LD ProfilePage + Person tanpa properti kosong",
  "Direktori nama dengan aturan index ≥ 2 profil",
  "Pencarian internal noindex atau di-disallow",
  "Flag visibilitas mengatur HTML, sitemap, dan robots sekaligus",
  "Sitemap profil publik dengan lastmod yang benar",
  "Link silang: profil ↔ organisasi ↔ direktori ↔ rekomendasi",
];
