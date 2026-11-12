import { LayoutGrid, Table, List } from "lucide-react";

/**
 * Переключатель режима отображения сотрудников
 */
export const ViewSwitcher = ({ viewMode, onViewModeChange }) => {
  const modes = [
    { id: "cards", label: "Карточки", icon: LayoutGrid },
    { id: "table", label: "Таблица", icon: Table },
    { id: "compact", label: "Список", icon: List },
  ];

  return (
    <div className="inline-flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1 shadow-sm">
      {modes.map((mode) => {
        const Icon = mode.icon;
        const isActive = viewMode === mode.id;

        return (
          <button
            key={mode.id}
            onClick={() => onViewModeChange(mode.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              isActive
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-100"
            }`}
            title={mode.label}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{mode.label}</span>
          </button>
        );
      })}
    </div>
  );
};
