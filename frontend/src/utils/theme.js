// frontend/src/utils/theme.js
const STORAGE_KEY = "theme"; // 'light' | 'dark' | 'system'

export function getStoredTheme() {
  const v = localStorage.getItem(STORAGE_KEY);
  return v === "light" || v === "dark" || v === "system" ? v : "system";
}

export function setStoredTheme(v) {
  localStorage.setItem(STORAGE_KEY, v);
}

export function getSystemPrefersDark() {
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** 把主题应用到 <html data-theme="..."> */
export function applyTheme(theme) {
  const root = document.documentElement;
  const resolved = theme === "system" ? (getSystemPrefersDark() ? "dark" : "light") : theme;
  root.setAttribute("data-theme", resolved);
  // 通知全局（给图表或其他订阅者）
  window.dispatchEvent(new CustomEvent("themechange", { detail: { theme, resolved } }));
}

/** 当 theme==='system' 时，跟随系统变化 */
export function observeSystemTheme(callback) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const handler = () => callback(mq.matches ? "dark" : "light");
  mq.addEventListener ? mq.addEventListener("change", handler) : mq.addListener(handler);
  return () => {
    mq.removeEventListener ? mq.removeEventListener("change", handler) : mq.removeListener(handler);
  };
}
