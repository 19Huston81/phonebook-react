import { Megaphone, Calendar, User } from "lucide-react";
import { useData } from "../context/DataProvider";

/**
 * Блок объявлений — отображается вверху справочника
 */
export const AnnouncementsBlock = () => {
  const { announcements } = useData();

  // Фильтруем активные объявления с учётом дат
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const activeAnnouncements = announcements
    .filter((a) => {
      if (!a.active) return false;

      if (a.startDate) {
        const start = new Date(a.startDate);
        start.setHours(0, 0, 0, 0);
        if (today < start) return false;
      }

      if (a.endDate) {
        const end = new Date(a.endDate);
        end.setHours(23, 59, 59, 999);
        if (today > end) return false;
      }

      return true;
    })
    .sort((a, b) => (a.sort || 0) - (b.sort || 0));

  if (activeAnnouncements.length === 0) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <div className="mb-6 space-y-3">
      {activeAnnouncements.map((announcement) => (
        <div
          key={announcement.id}
          className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 shadow-sm transition-colors duration-200"
        >
          {/* Заголовок объявления */}
          <div className="flex items-start gap-3 mb-3">
            <Megaphone className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap text-sm text-gray-700 dark:text-gray-300">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  <span className="font-medium">{announcement.author}</span>
                </span>
                <span className="text-gray-400 dark:text-gray-500">—</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {announcement.title}
                </span>
              </div>

              {/* Даты */}
              {(announcement.startDate || announcement.endDate) && (
                <div className="flex items-center gap-1 mt-1 text-xs text-gray-500 dark:text-gray-400">
                  <Calendar className="w-3 h-3" />
                  {announcement.startDate && (
                    <span>с {formatDate(announcement.startDate)}</span>
                  )}
                  {announcement.startDate && announcement.endDate && (
                    <span>по</span>
                  )}
                  {announcement.endDate && (
                    <span>{formatDate(announcement.endDate)}</span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Текст объявления */}
          <div
            className="prose prose-sm max-w-none text-gray-800 dark:text-gray-200 dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: announcement.text }}
          />
        </div>
      ))}
    </div>
  );
};
