"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookIcon,
  BriefcaseIcon,
  SearchIcon,
  SlidersIcon,
  TagIcon,
  UserIcon,
} from "@/components/icons";
import type { Dictionary } from "@/i18n/dictionaries";

const LINKS = [
  { href: "/", icon: SearchIcon, labelKey: "crawler" } as const,
  { href: "/metadata", icon: TagIcon, labelKey: "metadata" } as const,
  { href: "/seo-development", icon: SlidersIcon, labelKey: "seoDevelopment" } as const,
  { href: "/astra-otoshop", icon: BriefcaseIcon, labelKey: "caseStudy" } as const,
  { href: "/linkedin-seo-infra", icon: UserIcon, labelKey: "linkedinSeoInfra" } as const,
  { href: "/doc", icon: BookIcon, labelKey: "docs" } as const,
];

// Fixed, vertically centered on the right edge — a quick way to jump
// between the tool's pages without scrolling back up to the header.
// sm+ only: on a phone-width screen there's no room for a floating dock
// that doesn't cover content, so the header shows text links there instead.
export function SideNav({ dict }: { dict: Dictionary }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-1 rounded-full border border-border/60 bg-card/60 p-1.5 shadow-lg backdrop-blur-xl sm:flex"
    >
      {LINKS.map(({ href, icon: Icon, labelKey }) => {
        const active = pathname === href;
        const label = dict.header[labelKey];
        return (
          <Link
            key={href}
            href={href}
            aria-label={label}
            aria-current={active ? "page" : undefined}
            className={`group relative flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {/* Tooltip to the left of the dock, on hover and keyboard focus. */}
            <span
              aria-hidden
              className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground opacity-0 shadow-lg transition duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
            >
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
