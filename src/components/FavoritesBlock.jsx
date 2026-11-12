import { Star, X, Users } from "lucide-react";
import { useData } from "../context/DataProvider";

/**
 * Блок избранных сотрудников — отображается вверху страницы
 */
export const FavoritesBlock = ({ favoriteIds, onRemoveFavorite, viewMode }) => {
  const { users, departments } = useData();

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
    <div className="mb-6 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-3">
        <Star className="w-5 h-5 text-yellow-600 fill-yellow-600" />
        <h3 className="font-semibold text-gray-900">Избранные контакты</h3>
        <span className="text-sm text-gray-500">({favoriteUsers.length})</span>
      </div>

      {/* Карточки избранных */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {favoriteUsers.map((user) => (
          <div
            key={user.id}
            className="bg-white border border-gray-200 rounded-lg p-3 relative hover:shadow-md transition-shadow"
          >
            {/* Кнопка удаления */}
            <button
              onClick={() => onRemoveFavorite(user.id)}
              className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
              title="Удалить из избранного"
            >
              <X className="w-4 h-4" />
            </button>

            {/* ФИО */}
            <div className="pr-6">
              <div className="font-medium text-sm text-gray-900 truncate">
                {user.fio || "—"}
              </div>
              {user.position && (
                <div className="text-xs text-gray-500 truncate mt-0.5">
                  {user.position}
                </div>
              )}
            </div>

            {/* Отдел */}
            <div className="text-xs text-gray-400 mt-1 truncate">
              {user.department}
            </div>

            {/* Контакты */}
            <div className="flex items-center gap-2 mt-2 text-xs flex-wrap">
              {user.phone_local && (
                <span className="inline-flex items-center gap-1 text-gray-700">
                  <Users className="w-3 h-3" />
                  {user.phone_local}
                </span>
              )}
              {user.phone_mobile && (
                <a
                  href={`tel:${user.phone_mobile.replace(/[\s()-]/g, "")}`}
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                >
                  📱 {user.phone_mobile}
                </a>
              )}
              {user.email && (
                <span className="text-blue-600 truncate">✉ {user.email}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
