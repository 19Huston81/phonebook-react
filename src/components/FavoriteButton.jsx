import { Star } from "lucide-react";

/**
 * Кнопка добавления/удаления из избранного
 */
export const FavoriteButton = ({ isFavorite, onToggle, size = "sm" }) => {
  const sizeClasses =
    size === "sm" ? "w-6 h-6" : size === "md" ? "w-8 h-8" : "w-10 h-10";

  const iconSize =
    size === "sm" ? "w-3.5 h-3.5" : size === "md" ? "w-4 h-4" : "w-5 h-5";

  return (
    <button
      onClick={(e) => {
        e.stopPropagation(); // Предотвращаем всплытие события
        onToggle();
      }}
      className={`${sizeClasses} flex items-center justify-center rounded-full transition-all ${
        isFavorite
          ? "bg-yellow-100 text-yellow-600 hover:bg-yellow-200"
          : "bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
      }`}
      title={isFavorite ? "Удалить из избранного" : "Добавить в избранное"}
    >
      <Star className={`${iconSize} ${isFavorite ? "fill-current" : ""}`} />
    </button>
  );
};
