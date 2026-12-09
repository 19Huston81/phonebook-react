import { Star } from "lucide-react";

/**
 * Кнопка добавления/удаления из избранного
 */
export const FavoriteButton = ({ isFavorite, onToggle, size = "sm" }) => {
  const sizeClasses =
    size === "sm" ? "w-7 h-7" : size === "md" ? "w-8 h-8" : "w-10 h-10";

  const iconSize =
    size === "sm" ? "w-3.5 h-3.5" : size === "md" ? "w-4 h-4" : "w-5 h-5";

  return (
    <button
      onClick={(e) => {
        e.stopPropagation(); // Предотвращаем всплытие события
        onToggle();
      }}
      className={`${sizeClasses} flex items-center justify-center rounded-full transition-all duration-200 ${
        isFavorite
          ? "bg-yellow-100 dark:bg-yellow-900/40 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-200 dark:hover:bg-yellow-900/60"
          : "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600 hover:text-gray-600 dark:hover:text-gray-300"
      }`}
      title={isFavorite ? "Удалить из избранного" : "Добавить в избранное"}
    >
      <Star className={`${iconSize} ${isFavorite ? "fill-current" : ""}`} />
    </button>
  );
};
