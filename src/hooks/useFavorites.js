import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "phonebook_favorites";

/**
 * Хук для управления избранными сотрудниками
 * Сохраняет список ID в localStorage
 */
export const useFavorites = () => {
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn("Не удалось прочитать избранные из localStorage:", err);
    }
    return [];
  });

  // Сохраняем в localStorage при изменении
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch (err) {
      console.warn("Не удалось сохранить избранные в localStorage:", err);
    }
  }, [favoriteIds]);

  // Добавить в избранное
  const addFavorite = useCallback((userId) => {
    setFavoriteIds((prev) => {
      if (prev.includes(userId)) return prev;
      return [...prev, userId];
    });
  }, []);

  // Удалить из избранного
  const removeFavorite = useCallback((userId) => {
    setFavoriteIds((prev) => prev.filter((id) => id !== userId));
  }, []);

  // Переключить (добавить/удалить)
  const toggleFavorite = useCallback((userId) => {
    setFavoriteIds((prev) => {
      if (prev.includes(userId)) {
        return prev.filter((id) => id !== userId);
      }
      return [...prev, userId];
    });
  }, []);

  // Проверить, является ли сотрудник избранным
  const isFavorite = useCallback(
    (userId) => favoriteIds.includes(userId),
    [favoriteIds],
  );

  // Очистить все избранные
  const clearFavorites = useCallback(() => {
    setFavoriteIds([]);
  }, []);

  return {
    favoriteIds,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
    clearFavorites,
  };
};
