import type { ReactNode } from "react";

import { siteConfig } from "@/lib/site";

const icons: Record<string, ReactNode> = {
  tiktok: (
    <path d="M16.5 3h-2.6v11.4a2.4 2.4 0 1 1-2.4-2.4c.2 0 .5 0 .7.1V9.4a5.1 5.1 0 1 0 4.3 5v-5a5.5 5.5 0 0 0 3.2 1V7.7a3.2 3.2 0 0 1-3.2-3.2V3Z" />
  ),
};

type SocialLinksProps = {
  className?: string;
  /** "inverse" sits on the aubergine footer, "default" on ivory surfaces. */
  tone?: "default" | "inverse";
};

export function SocialLinks({ className = "", tone = "inverse" }: SocialLinksProps) {
  const ring =
    tone === "inverse"
      ? "border-ivory/25 text-ivory hover:border-champagne-light hover:text-champagne-light"
      : "border-stone-deep text-espresso hover:border-plum hover:text-plum";

  return (
    <ul className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      {siteConfig.socials.map((social) => (
        <li key={social.label}>
          <a
            href={social.href}
            target="_blank"
            rel="me noreferrer noopener"
            className={`flex h-11 w-11 items-center justify-center border transition-colors duration-300 ${ring}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="currentColor"
              stroke="currentColor"
              strokeLinecap="round"
            >
              {icons[social.icon]}
            </svg>
            <span className="sr-only">
              {social.label} — {social.handle} (opens in a new tab)
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
