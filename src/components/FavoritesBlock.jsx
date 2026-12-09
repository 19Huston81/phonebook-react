import { useState } from "react";
import { Star, X, Users, Check, Mail } from "lucide-react";
import { useData } from "../context/DataProvider";

/**
 * Блок избранных сотрудников — отображается вверху страницы
 */
export const FavoritesBlock = ({ favoriteIds, onRemoveFavorite, viewMode }) => {
  const { users, departments } = useData();
  const [copiedEmailId, setCopiedEmailId] = useState(null);

  const copyToClipboard = async (text, userId) => {
    if (!text) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        try {
          document.execCommand("copy");
        } finally {
          document.body.removeChild(textarea);
        }
      }
      setCopiedEmailId(userId);
      setTimeout(() => setCopiedEmailId(null), 2000);
    } catch (err) {
      console.error("Ошибка копирования:", err);
    }
  };

  if (favoriteIds.length === 0) return null;

  // Получаем данные избранных сотрудников
  const favoriteUsers = favoriteIds
    .map((id) => users.find((u) => u.id === id))
    .filter((u) => u && u.active) // Только активные сотрудники
    .map((user) => {
      const dept = departments.find((d) => d.id === user.department_id);
      return {
        ...user,
        department: dept ? dept.name : "(отдел не указан)",
      };
    });

  if (favoriteUsers.length === 0) return null;

  return (
    <div className="mb-6 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 transition-colors duration-200">
      <div className="flex items-center gap-2 mb-3">
        <Star className="w-5 h-5 text-yellow-600 dark:text-yellow-500 fill-yellow-600 dark:fill-yellow-500" />
        <h3 className="font-semibold text-gray-900 dark:text-gray-100">
          Избранные контакты
        </h3>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          ({favoriteUsers.length})
        </span>
      </div>

      {/* Карточки избранных */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {favoriteUsers.map((user) => (
          <div
            key={user.id}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 relative hover:shadow-md transition-all duration-200"
          >
            {/* Кнопка удаления */}
            <button
              onClick={() => onRemoveFavorite(user.id)}
              className="absolute top-2 right-2 p-1 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
              title="Удалить из избранного"
            >
              <X className="w-4 h-4" />
            </button>

            {/* ФИО */}
            <div className="pr-6">
              <div className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
                {user.fio || "—"}
              </div>
              {user.position && (
                <div className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                  {user.position}
                </div>
              )}
            </div>

            {/* Отдел */}
            <div className="text-xs text-gray-400 dark:text-gray-500 mt-1 truncate">
              {user.department}
            </div>

            {/* Контакты */}
            <div className="flex items-center gap-2 mt-2 text-xs flex-wrap">
              {user.phone_local && (
                <span className="inline-flex items-center gap-1 text-gray-700 dark:text-gray-300">
                  <Users className="w-3 h-3" />
                  {user.phone_local}
                </span>
              )}
              {user.phone_mobile && (
                <a
                  href={`tel:${user.phone_mobile.replace(/[\s()-]/g, "")}`}
                  className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                >
                  📱 {user.phone_mobile}
                </a>
              )}
              {user.email && (
                <button
                  onClick={() => copyToClipboard(user.email, user.id)}
                  className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline truncate max-w-full"
                  title="Нажмите, чтобы скопировать"
                >
                  <Mail className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{user.email}</span>
                  {copiedEmailId === user.id && (
                    <Check className="w-3 h-3 text-green-600 dark:text-green-400 flex-shrink-0" />
                  )}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
