export type ThemePreference = "light" | "dark" | "system";

export const themeStorageKey = "neuroarc-theme";

export const themePreferences: ThemePreference[] = ["light", "dark", "system"];

export function getThemeScript() {
  const script = `
(function () {
  try {
    document.documentElement.classList.add("dark");
    document.documentElement.setAttribute("data-theme", "dark");
  } catch (err) {
    console.error("NeuroArc theme script error", err);
  }
})();`.trim();

  return script;
}

