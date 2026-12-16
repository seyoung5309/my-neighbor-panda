// 화면 모드(라이트/다크) 선택을 이 기기에 저장해요.
// 피그마에 다크 디자인이 아직 없어서, 지금은 선택값만 저장하고 <html data-theme="dark">만 붙여요.
// 다크 색이 정해지면 tokens.css에 [data-theme="dark"] { --color-... } 로 색만 덮어쓰면 돼요.

const KEY = "neighborPanda.theme";

/** @returns {"light" | "dark"} */
export function loadTheme() {
  return localStorage.getItem(KEY) === "dark" ? "dark" : "light";
}

/** @param {"light" | "dark"} theme */
export function saveTheme(theme) {
  localStorage.setItem(KEY, theme);
  applyTheme(theme);
}

export function applyTheme(theme = loadTheme()) {
  document.documentElement.dataset.theme = theme;
}
