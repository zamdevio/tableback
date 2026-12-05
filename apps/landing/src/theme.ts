const TOGGLE_ID = "theme-toggle";

type Theme = "light" | "dark";

const THEME_COLOR: Record<Theme, string> = {
  light: "#0F766E",
  dark: "#071412",
};

function readThemeCookie(): Theme | null {
  const match = document.cookie.match(/(?:^|;\s*)tb-theme=(light|dark)(?:;|$)/);
  const value = match?.[1];
  return value === "light" || value === "dark" ? value : null;
}

function writeThemeCookie(theme: Theme): void {
  let value = `tb-theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;
  if (location.protocol === "https:") value += "; Secure";
  // Cookie Store API is not used: a first-party cookie must work in the blocking boot script too.
  // biome-ignore lint/suspicious/noDocumentCookie: persist the manual theme choice in a first-party cookie
  document.cookie = value;
}

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", THEME_COLOR[theme]);
}

function currentTheme(): Theme {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  return readThemeCookie() ?? systemTheme();
}

function syncToggle(theme: Theme): void {
  const btn = document.getElementById(TOGGLE_ID);
  if (!(btn instanceof HTMLButtonElement)) return;
  const next = theme === "dark" ? "light" : "dark";
  btn.setAttribute("aria-label", `Switch to ${next} theme`);
  btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
}

function setTheme(theme: Theme, persist: boolean): void {
  applyTheme(theme);
  if (persist) writeThemeCookie(theme);
  syncToggle(theme);
}

function init(): void {
  const initial = currentTheme();
  applyTheme(initial);
  syncToggle(initial);

  document.getElementById(TOGGLE_ID)?.addEventListener("click", () => {
    setTheme(currentTheme() === "dark" ? "light" : "dark", true);
  });

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
    if (readThemeCookie()) return;
    setTheme(event.matches ? "dark" : "light", false);
  });
}

init();
