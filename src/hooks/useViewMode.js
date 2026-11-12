import { useState, useEffect } from "react";

const STORAGE_KEY = "phonebook_view_mode";
const VALID_MODES = ["cards", "table", "compact"];

/**
 * Хук для управления режимом отображения сотрудников
 * Сохраняет выбор пользователя в localStorage
 */
export const useViewMode = () => {
  const [viewMode, setViewMode] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && VALID_MODES.includes(saved)) {
        return saved;
      }
    } catch (err) {
      console.warn("Не удалось прочитать режим из localStorage:", err);
    }
    return "cards"; // По умолчанию — карточки
  });

  // Сохраняем в localStorage при изменении
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, viewMode);
    } catch (err) {
      console.warn("Не удалось сохранить режим в localStorage:", err);
    }
  }, [viewMode]);

  return { viewMode, setViewMode };
};
