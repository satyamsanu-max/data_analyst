"use client";

import { Moon, Sun } from "lucide-react";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <a
      href={href}
      className="inline-flex shrink-0 items-center gap-2 text-[23px] font-[780] tracking-[-0.055em]"
    >
      <svg width="31" height="31" viewBox="0 0 34 34" aria-hidden>
        <path
          fill="#ff803f"
          d="M16 1c1 7-8 8-7 16-1-1-3-4-2-6C2 15 1 19 3 24c3 7 10 9 14 9s14-3 14-15c0-5-3-9-6-11 1 4-1 6-2 7C24 9 20 3 16 1Z"
        />
        <path fill="#431c10" d="m10 17 6 5v2l-6 5v-4l3-2-3-2zm7 9h7v3h-7z" />
      </svg>
      LYFF
    </a>
  );
}

export function ThemeButton() {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    document.cookie = "theme=" + (dark ? "dark" : "light") + "; path=/; max-age=31536000; samesite=lax";
  }
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={toggle}
      aria-label="Switch theme"
      title="Switch theme"
    >
      <Sun className="hidden size-[19px] dark:block" />
      <Moon className="size-[19px] dark:hidden" />
    </button>
  );
}
