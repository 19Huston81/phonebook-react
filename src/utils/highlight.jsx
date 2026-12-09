import React from "react";

/**
 * Экранирует спецсимволы регулярных выражений
 */
const escapeRegExp = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

/**
 * Подсвечивает все вхождения query в text
 * Возвращает массив React-элементов
 *
 * @param {string} text - исходный текст
 * @param {string} query - поисковый запрос
 * @returns {React.ReactNode[]}
 */
export const highlightText = (text, query) => {
  // Если нет текста или запроса — возвращаем как есть
  if (!text) return text;
  if (!query || query.trim().length < 2) return text;

  // Разбиваем запрос на отдельные слова (минимум 2 символа каждое)
  const words = query
    .trim()
    .split(/\s+/)
    .filter((w) => w.length >= 2)
    .map(escapeRegExp);

  if (words.length === 0) return text;

  // Создаём регулярку, которая ищет любое из слов
  const regex = new RegExp(`(${words.join("|")})`, "gi");
  const parts = text.split(regex);

  // Если совпадений нет — возвращаем как есть
  if (parts.length === 1) return text;

  return parts.map((part, index) => {
    // Проверяем, является ли часть совпадением
    const isMatch = words.some(
      (word) => part.toLowerCase() === word.toLowerCase(),
    );

    if (isMatch) {
      return (
        <mark
          key={index}
          className="bg-yellow-200 dark:bg-yellow-600/60 text-gray-900 dark:text-yellow-50 px-0.5 rounded font-medium"
        >
          {part}
        </mark>
      );
    }
    return part;
  });
};
