import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Dictionary, Locale } from "@/i18n/dictionaries";
import type { Theme } from "@/i18n/theme-constants";

// Same pages as the side dock minus the crawler (that's the logo's home).
// Only the two most used fit next to the toggles on a phone.
const NAV = [
  { href: "/metadata", labelKey: "metadata" },
  { href: "/doc", labelKey: "docs" },
] as const;

export function Header({
  dict,
  locale,
  theme,
}: {
  dict: Dictionary;
  locale: Locale;
  theme: Theme;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/60 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
            S
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold">{dict.header.brand}</p>
            <p className="text-xs text-muted-foreground">
              {dict.header.tagline}
            </p>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          {/* Phones only: from sm up the side dock (SideNav) has these. */}
          <nav aria-label="Main" className="flex items-center sm:hidden">
            {NAV.map(({ href, labelKey }) => (
              <Link
                key={href}
                href={href}
                className="rounded-full px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {dict.header[labelKey]}
              </Link>
            ))}
          </nav>
          <LanguageSwitcher locale={locale} />
          <ThemeToggle
            theme={theme}
            lightLabel={dict.header.theme.light}
            darkLabel={dict.header.theme.dark}
          />
        </div>
      </div>
    </header>
  );
}
