import { useState, useEffect } from "react";

const STORAGE_KEY = "phonebook_theme";

/**
 * Хук для управления темой (светлая/тёмная)
 */
export const useTheme = () => {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        return saved;
      }
      // Определяем системную тему
      if (
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
      ) {
        return "dark";
      }
    } catch (err) {
      console.warn("Не удалось прочитать тему:", err);
    }
    return "light";
  });

  // Применяем тему к документу
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (err) {
      console.warn("Не удалось сохранить тему:", err);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return { theme, setTheme, toggleTheme };
};
