import { useState } from "react";
import { FileSpreadsheet, X } from "lucide-react";
import { useData } from "../context/DataProvider";
import { exportToExcel } from "../utils/excelExport";

/**
 * Кнопка экспорта в Excel с модальным окном выбора филиала/отдела
 */
const ExportToExcelButton = () => {
  const { filials, departments, users } = useData();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFilialId, setSelectedFilialId] = useState("");
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");

  const sortedFilials = [...filials].sort((a, b) => a.sort - b.sort);

  const filialDepartments = selectedFilialId
    ? departments
        .filter(
          (d) => d.filial_id === Number(selectedFilialId) && d.parent_id === 0,
        )
        .sort((a, b) => a.sort - b.sort)
    : [];

  const handleExport = () => {
    if (!selectedFilialId) {
      alert("Выберите филиал");
      return;
    }

    exportToExcel({
      filials,
      departments,
      users,
      selectedFilialId: Number(selectedFilialId),
      selectedDepartmentId: selectedDepartmentId
        ? Number(selectedDepartmentId)
        : null,
    });

    setIsOpen(false);
    setSelectedFilialId("");
    setSelectedDepartmentId("");
  };

  const handleFilialChange = (e) => {
    setSelectedFilialId(e.target.value);
    setSelectedDepartmentId(""); // Сбрасываем отдел при смене филиала
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors shadow-sm"
        title="Экспорт в Excel"
      >
        <FileSpreadsheet className="w-4 h-4" />
      </button>

      {/* Модальное окно */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-md w-full">
            {/* Заголовок */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                Экспорт в Excel
              </h2>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            {/* Содержимое */}
            <div className="p-4 space-y-4">
              {/* Филиал */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Филиал <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedFilialId}
                  onChange={handleFilialChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Выберите филиал</option>
                  {sortedFilials.map((filial) => (
                    <option key={filial.id} value={filial.id}>
                      {filial.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Отдел (опционально) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Отдел{" "}
                  <span className="text-xs text-gray-500">(необязательно)</span>
                </label>
                <select
                  value={selectedDepartmentId}
                  onChange={(e) => setSelectedDepartmentId(e.target.value)}
                  disabled={!selectedFilialId}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"
                >
                  <option value="">Все отделы филиала</option>
                  {filialDepartments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Подсказка */}
              <div className="text-xs text-gray-500 dark:text-gray-400 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                💡 Если выбран только филиал — экспортируются все отделы. Если
                выбран ещё и отдел — только этот отдел.
              </div>
            </div>

            {/* Кнопки */}
            <div className="flex gap-2 p-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={handleExport}
                disabled={!selectedFilialId}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
              >
                Экспортировать
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ExportToExcelButton;
