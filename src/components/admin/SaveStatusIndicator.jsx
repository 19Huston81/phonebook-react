import { CheckCircle, Loader, AlertCircle, Clock } from "lucide-react";
import { useData } from "../../context/DataProvider";

/**
 * Компактный индикатор статуса автосохранения для шапки админки
 */
export const SaveStatusIndicator = () => {
  const { saveStatus, lastSavedAt } = useData();

  // Не показываем ничего, если сохранений ещё не было и процесс не идёт
  if (saveStatus === "idle" && !lastSavedAt) return null;

  const formatTime = (date) => {
    return date.toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-gray-200 shadow-sm transition-all duration-300">
      {saveStatus === "saving" && (
        <>
          <Loader className="w-3.5 h-3.5 text-blue-600 animate-spin" />
          <span className="text-blue-700">Сохранение...</span>
        </>
      )}

      {saveStatus === "saved" && (
        <>
          <CheckCircle className="w-3.5 h-3.5 text-green-600" />
          <span className="text-green-700">
            Сохранено {lastSavedAt ? `в ${formatTime(lastSavedAt)}` : ""}
          </span>
        </>
      )}

      {saveStatus === "error" && (
        <>
          <AlertCircle className="w-3.5 h-3.5 text-red-600" />
          <span className="text-red-700">Ошибка сохранения</span>
        </>
      )}

      {saveStatus === "idle" && lastSavedAt && (
        <>
          <Clock className="w-3.5 h-3.5 text-gray-500" />
          <span className="text-gray-600">
            Сохранено в {formatTime(lastSavedAt)}
          </span>
        </>
      )}
    </div>
  );
};
