// frontend/src/context/ThemeContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { getStoredTheme, setStoredTheme, applyTheme, observeSystemTheme } from "../utils/theme";

const ThemeContext = createContext({ theme: "system", setTheme: () => {} });

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(getStoredTheme());

  // 初始化 & 响应 System
  useEffect(() => {
    applyTheme(theme);
    setStoredTheme(theme);

    if (theme === "system") {
      const stop = observeSystemTheme(() => applyTheme("system"));
      return () => stop();
    }
  }, [theme]);

  const setTheme = (next) => setThemeState(next); // 'light'|'dark'|'system'

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
