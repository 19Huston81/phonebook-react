import { ChevronDown, ChevronRight, Users } from "lucide-react";
import { EmployeeCard } from "./EmployeeCard";

/**
 * Компонент отдела с раскрытием списка сотрудников
 * Теперь управляется извне (props isOpen, onToggle)
 */
export const DepartmentTree = ({
  department,
  users,
  isOpen,
  onToggle,
  isFavorite,
  onToggleFavorite,
}) => {
  const activeUsers = users.filter((u) => u.active);

  if (activeUsers.length === 0) return null;

  return (
    <div className="mb-1">
      <button
        onClick={onToggle}
        className={`w-full flex items-center gap-2 p-2.5 rounded-lg transition-colors text-left ${
          isOpen
            ? "bg-blue-50 dark:bg-blue-900/30 text-blue-800 dark:text-blue-100"
            : "bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"
        }`}
      >
        {isOpen ? (
          <ChevronDown className="w-4 h-4 flex-shrink-0" />
        ) : (
          <ChevronRight className="w-4 h-4 flex-shrink-0" />
        )}
        <Users className="w-4 h-4 flex-shrink-0" />
        <span className="font-medium flex-1 text-sm">{department.name}</span>
        <span
          className={`text-xs px-2 py-0.5 rounded-full ${
            isOpen
              ? "bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-blue-100"
              : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
          }`}
        >
          {activeUsers.length}
        </span>
      </button>

      {isOpen && (
        <div className="mt-2 ml-4 space-y-2 border-l-2 border-gray-200 dark:border-gray-700 pl-3">
          {activeUsers
            .sort((a, b) => a.sort - b.sort)
            .map((user) => (
              <EmployeeCard
                key={user.id}
                user={user}
                isFavorite={isFavorite ? isFavorite(user.id) : false}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
        </div>
      )}
    </div>
  );
};
