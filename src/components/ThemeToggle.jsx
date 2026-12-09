import { Sun, Moon } from "lucide-react";
import { useTheme } from "../hooks/useTheme";

/**
 * Переключатель светлой/тёмной темы
 */
export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors shadow-sm"
      title={
        theme === "dark"
          ? "Переключить на светлую тему"
          : "Переключить на тёмную тему"
      }
    >
      {theme === "dark" ? (
        <Sun className="w-4 h-4" />
      ) : (
        <Moon className="w-4 h-4" />
      )}
    </button>
  );
};
