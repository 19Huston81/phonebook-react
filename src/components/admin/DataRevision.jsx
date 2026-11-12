import { useState, useMemo } from "react";
import {
  AlertTriangle,
  Trash2,
  CheckCircle,
  X,
  Users,
  Building,
  FolderTree,
} from "lucide-react";
import { useData } from "../../context/DataProvider";

/**
 * Модальное окно ревизии данных — поиск "мёртвых" записей
 */
export const DataRevision = ({ onClose }) => {
  const { filials, departments, users, deleteUser, deleteDepartment } =
    useData();
  const [selectedItems, setSelectedItems] = useState(new Set());

  // Проверка целостности данных
  const issues = useMemo(() => {
    const result = {
      usersWithInvalidDepartment: [],
      departmentsWithInvalidFilial: [],
      departmentsWithInvalidParent: [],
    };

    // 1. Сотрудники с несуществующим department_id
    users.forEach((user) => {
      const dept = departments.find((d) => d.id === user.department_id);
      if (!dept) {
        result.usersWithInvalidDepartment.push({
          id: user.id,
          type: "user",
          name: user.fio || user.position || "(без имени)",
          invalidField: "department_id",
          invalidValue: user.department_id,
        });
      }
    });

    // 2. Отделы с несуществующим filial_id
    departments.forEach((dept) => {
      const filial = filials.find((f) => f.id === dept.filial_id);
      if (!filial) {
        result.departmentsWithInvalidFilial.push({
          id: dept.id,
          type: "department",
          name: dept.name || "(без названия)",
          invalidField: "filial_id",
          invalidValue: dept.filial_id,
        });
      }

      // 3. Отделы с несуществующим parent_id (если parent_id !== 0)
      if (dept.parent_id !== 0) {
        const parent = departments.find((d) => d.id === dept.parent_id);
        if (!parent) {
          result.departmentsWithInvalidParent.push({
            id: dept.id,
            type: "department",
            name: dept.name || "(без названия)",
            invalidField: "parent_id",
            invalidValue: dept.parent_id,
          });
        }
      }
    });

    return result;
  }, [filials, departments, users]);

  // Все проблемы в одном списке
  const allIssues = useMemo(
    () => [
      ...issues.usersWithInvalidDepartment,
      ...issues.departmentsWithInvalidFilial,
      ...issues.departmentsWithInvalidParent,
    ],
    [issues],
  );

  const totalIssues = allIssues.length;

  // Переключение выбора
  const toggleItem = (itemId) => {
    setSelectedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  // Выбрать все
  const selectAll = () => {
    if (selectedItems.size === totalIssues) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(allIssues.map((item) => item.id)));
    }
  };

  // Удалить выбранные
  const handleDeleteSelected = () => {
    if (selectedItems.size === 0) {
      alert("Выберите записи для удаления");
      return;
    }

    const confirmMsg = `Удалить ${selectedItems.size} запись(ей)?\n\nЭто действие нельзя отменить.`;
    if (!window.confirm(confirmMsg)) return;

    allIssues.forEach((item) => {
      if (selectedItems.has(item.id)) {
        if (item.type === "user") {
          deleteUser(item.id);
        } else if (item.type === "department") {
          deleteDepartment(item.id);
        }
      }
    });

    setSelectedItems(new Set());
  };

  // Иконка для типа записи
  const getItemIcon = (item) => {
    if (item.type === "user") return Users;
    if (item.invalidField === "filial_id") return Building;
    return FolderTree;
  };

  // Цвет для типа проблемы
  const getItemColor = (item) => {
    if (item.type === "user") return "text-blue-600 bg-blue-50";
    if (item.invalidField === "filial_id")
      return "text-purple-600 bg-purple-50";
    return "text-orange-600 bg-orange-50";
  };

  // Описание проблемы
  const getIssueDescription = (item) => {
    if (item.type === "user") {
      return `Сотрудник ссылается на несуществующий отдел (ID: ${item.invalidValue})`;
    }
    if (item.invalidField === "filial_id") {
      return `Отдел ссылается на несуществующий филиал (ID: ${item.invalidValue})`;
    }
    return `Отдел ссылается на несуществующий родительский отдел (ID: ${item.invalidValue})`;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Заголовок */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Ревизия данных
              </h2>
              <p className="text-xs text-gray-500">
                Проверка целостности ссылок
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Содержимое */}
        <div className="flex-1 overflow-y-auto p-4">
          {totalIssues === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Проблем не обнаружено
              </h3>
              <p className="text-gray-600">
                Все ссылки между сотрудниками, отделами и филиалами корректны
              </p>
            </div>
          ) : (
            <>
              {/* Статистика */}
              <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-orange-600" />
                  <span className="font-semibold text-orange-900">
                    Обнаружено проблем: {totalIssues}
                  </span>
                </div>
                <div className="text-sm text-orange-800 space-y-1">
                  {issues.usersWithInvalidDepartment.length > 0 && (
                    <div>
                      • Сотрудников с несуществующими отделами:{" "}
                      {issues.usersWithInvalidDepartment.length}
                    </div>
                  )}
                  {issues.departmentsWithInvalidFilial.length > 0 && (
                    <div>
                      • Отделов с несуществующими филиалами:{" "}
                      {issues.departmentsWithInvalidFilial.length}
                    </div>
                  )}
                  {issues.departmentsWithInvalidParent.length > 0 && (
                    <div>
                      • Отделов с несуществующими родительскими отделами:{" "}
                      {issues.departmentsWithInvalidParent.length}
                    </div>
                  )}
                </div>
              </div>

              {/* Список проблем */}
              <div className="space-y-2">
                {allIssues.map((item) => {
                  const Icon = getItemIcon(item);
                  const colorClass = getItemColor(item);
                  const isSelected = selectedItems.has(item.id);

                  return (
                    <div
                      key={`${item.type}-${item.id}`}
                      className={`flex items-center gap-3 p-3 border rounded-lg transition-colors ${
                        isSelected
                          ? "border-red-300 bg-red-50"
                          : "border-gray-200 bg-white hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleItem(item.id)}
                        className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
                      />
                      <div
                        className={`w-8 h-8 rounded flex items-center justify-center ${colorClass}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900 truncate">
                          {item.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {getIssueDescription(item)}
                        </div>
                      </div>
                      <div className="text-xs text-gray-400">ID: {item.id}</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Футер с кнопками */}
        {totalIssues > 0 && (
          <div className="flex items-center justify-between p-4 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center gap-3">
              <button
                onClick={selectAll}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                {selectedItems.size === totalIssues
                  ? "Снять выбор"
                  : "Выбрать все"}
              </button>
              <span className="text-sm text-gray-500">
                Выбрано: {selectedItems.size} из {totalIssues}
              </span>
            </div>
            <button
              onClick={handleDeleteSelected}
              disabled={selectedItems.size === 0}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium text-sm"
            >
              <Trash2 className="w-4 h-4" />
              Удалить выбранные
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
