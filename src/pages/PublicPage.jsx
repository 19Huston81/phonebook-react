import { useState, useEffect, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { Settings } from "lucide-react";
import { useData } from "../context/DataProvider";
import { SearchBar } from "../components/SearchBar";
import { FilialAccordion } from "../components/FilialAccordion";
import { SearchResults } from "../components/SearchResults";
import { ScrollToTopButton } from "../components/ScrollToTopButton";
import { useViewMode } from "../hooks/useViewMode";
import { ViewSwitcher } from "../components/ViewSwitcher";
import { useFavorites } from "../hooks/useFavorites";
import { FavoritesBlock } from "../components/FavoritesBlock";
import { AnnouncementsBlock } from "../components/AnnouncementsBlock";
import { ThemeToggle } from "../components/ThemeToggle";

// Компонент будет загружен только при первом рендере
const ExportToExcelButton = lazy(
  () => import("../components/ExportToExcelButton"),
);

/**
 * Форматирование даты на русском языке
 */
const formatRussianDate = (date) => {
  const months = [
    "января",
    "февраля",
    "марта",
    "апреля",
    "мая",
    "июня",
    "июля",
    "августа",
    "сентября",
    "октября",
    "ноября",
    "декабря",
  ];
  const days = [
    "воскресенье",
    "понедельник",
    "вторник",
    "среда",
    "четверг",
    "пятница",
    "суббота",
  ];

  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const dayOfWeek = days[date.getDay()];

  return `${day} ${month} ${year} г., ${dayOfWeek}`;
};

/**
 * Форматирование времени
 */
const formatTime = (date) => {
  return date.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

/**
 * Публичная страница справочника
 */
export default function PublicPage() {
  const { loading, error, refetch } = useData();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const { viewMode, setViewMode } = useViewMode();
  const { favoriteIds, toggleFavorite, removeFavorite, isFavorite } =
    useFavorites();

  // Обновляем время каждую секунду
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 transition-colors duration-200">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Загрузка данных...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 transition-colors duration-200">
        <div className="text-center max-w-md">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Ошибка загрузки
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={refetch}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Повторить
          </button>
        </div>
      </div>
    );
  }

  const isSearching = searchQuery.trim().length >= 2;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      {/* Шапка */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Левая часть: логотип и название */}
            <div className="flex items-center gap-4">
              <img
                src="/logo.png"
                alt="Логотип"
                className="h-12 w-auto object-contain"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
              <div>
                <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400 leading-tight">
                  Телефонный справочник
                </h1>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  АО "Чукотэнерго"
                </p>
              </div>
            </div>

            {/* Правая часть: дата/время, ссылка на админку и тема */}
            <div className="text-right">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {formatRussianDate(currentTime)}
              </div>
              <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                {formatTime(currentTime)}
              </div>

              {/* Строка с админкой, темой и экспортом */}
              <div className="flex items-center justify-end gap-3 mt-1">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <Settings className="w-3 h-3" />
                  Админ-панель
                </Link>
                <ThemeToggle />
                {/* Ленивая загрузка кнопки экспорта */}
                <Suspense
                  fallback={
                    <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400 dark:border-gray-500"></div>
                    </div>
                  }
                >
                  <ExportToExcelButton />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Основной контент */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Объявления */}
        <AnnouncementsBlock />

        {/* Избранные контакты */}
        <FavoritesBlock
          favoriteIds={favoriteIds}
          onRemoveFavorite={removeFavorite}
          viewMode={viewMode}
        />

        {/* Поиск и переключатель вида */}
        <div className="mb-6 flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <SearchBar onSearch={setSearchQuery} />
          </div>
          <ViewSwitcher viewMode={viewMode} onViewModeChange={setViewMode} />
        </div>

        {/* Результаты поиска или аккордеон */}
        {isSearching ? (
          <SearchResults
            query={searchQuery}
            viewMode={viewMode}
            isFavorite={isFavorite}
            onToggleFavorite={toggleFavorite}
          />
        ) : (
          <FilialAccordion
            viewMode={viewMode}
            isFavorite={isFavorite}
            onToggleFavorite={toggleFavorite}
          />
        )}
      </main>

      {/* Кнопка "Наверх" */}
      <ScrollToTopButton />

      {/* Подвал */}
      <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 mt-12 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-500 dark:text-gray-400 text-sm">
            АО "Чукотэнерго". Телефонный справочник © {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
