export type Theme = "light" | "dark";

const THEME_COLOR: Record<Theme, string> = {
  light: "#0F766E",
  dark: "#071412",
};

export function readThemeCookie(): Theme | null {
  const match = document.cookie.match(/(?:^|;\s*)tb-theme=(light|dark)(?:;|$)/);
  const value = match?.[1];
  return value === "light" || value === "dark" ? value : null;
}

export function writeThemeCookie(theme: Theme): void {
  let value = `tb-theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;
  if (location.protocol === "https:") value += "; Secure";
  // Cookie Store API is not used: a first-party cookie must work in the blocking boot script too.
  // biome-ignore lint/suspicious/noDocumentCookie: persist the manual theme choice in a first-party cookie
  document.cookie = value;
}

export function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function resolvedTheme(): Theme {
  return readThemeCookie() ?? systemTheme();
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_COLOR[theme]);
}
