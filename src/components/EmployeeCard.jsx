import { useState } from "react";
import {
  Mail,
  Phone,
  Smartphone,
  Home,
  Building2,
  Check,
  User,
} from "lucide-react";
import { FavoriteButton } from "./FavoriteButton";
import { highlightText } from "../utils/highlight";

/**
 * Карточка сотрудника (компактный вариант, без внутреннего телефона)
 */
export const EmployeeCard = ({
  user,
  isFavorite,
  onToggleFavorite,
  searchQuery,
}) => {
  const [copied, setCopied] = useState(false);

  /**
   * Универсальное копирование в буфер обмена
   * Работает и по HTTPS (через navigator.clipboard),
   * и по HTTP (через фолбэк на execCommand)
   */
  const copyToClipboard = async (text) => {
    if (!text) return;

    try {
      // Вариант 1: современный API (работает по HTTPS и localhost)
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        // Вариант 2: фолбэк через временный textarea (работает везде)
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        textarea.style.left = "-9999px";
        textarea.style.top = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();

        try {
          document.execCommand("copy");
        } finally {
          document.body.removeChild(textarea);
        }
      }

      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Ошибка копирования:", err);
    }
  };

  // Компонент для отображения одного поля контакта
  const ContactItem = ({ icon: Icon, label, value, isLink, isEmail }) => {
    if (!value) return null;

    return (
      <div className="inline-flex items-center gap-1.5 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 rounded-md px-2.5 py-1 text-xs text-gray-700 dark:text-gray-200 transition-colors duration-200">
        <Icon className="w-3 h-3 text-gray-400 dark:text-gray-400 flex-shrink-0" />
        <span className="text-gray-500 dark:text-gray-400 font-medium">
          {label}:
        </span>
        {isLink ? (
          <a
            href={`tel:${value.replace(/[\s()-]/g, "")}`}
            className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
          >
            {value}
          </a>
        ) : isEmail ? (
          <button
            onClick={() => copyToClipboard(value)}
            className="text-blue-600 dark:text-blue-400 hover:underline font-medium flex items-center gap-1"
            title="Нажмите, чтобы скопировать"
          >
            {searchQuery ? highlightText(value, searchQuery) : value}
            {copied ? (
              <Check className="w-3 h-3 text-green-600 dark:text-green-400" />
            ) : (
              <span className="text-gray-400 dark:text-gray-500">📋</span>
            )}
          </button>
        ) : (
          <span className="font-medium">
            {searchQuery ? highlightText(value, searchQuery) : value}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="border border-gray-400 dark:border-gray-600 rounded-lg p-3 bg-gray-100 dark:bg-gray-800 hover:shadow-md transition-all duration-200 hover:border-blue-300 dark:hover:border-blue-500">
      {/* Заголовок: ФИО и должность + кнопка избранного */}
      <div className="mb-2 pb-2 border-b border-gray-100 dark:border-gray-700 flex items-start gap-2">
        <div className="flex-1 min-w-0">
          {user.fio ? (
            <>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm leading-tight">
                {searchQuery ? highlightText(user.fio, searchQuery) : user.fio}
              </h3>
              {user.position && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {searchQuery
                    ? highlightText(user.position, searchQuery)
                    : user.position}
                </p>
              )}
            </>
          ) : (
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0" />
              {user.position ? (
                <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                  {user.position}
                </span>
              ) : (
                <span className="text-sm text-gray-400 dark:text-gray-500 italic">
                  Должность не указана
                </span>
              )}
            </div>
          )}
        </div>

        {/* Кнопка избранного */}
        {onToggleFavorite && (
          <FavoriteButton
            isFavorite={isFavorite}
            onToggle={() => onToggleFavorite(user.id)}
            size="sm"
          />
        )}
      </div>

      {/* Контакты: flex-wrap для переноса на новую строку */}
      <div className="flex flex-wrap gap-1.5">
        <ContactItem
          icon={Building2}
          label="Внутренний"
          value={user.phone_local}
        />
        <ContactItem icon={Phone} label="Городской" value={user.phone_city} />
        <ContactItem
          icon={Smartphone}
          label="Мобильный"
          value={user.phone_mobile}
          isLink
        />
        <ContactItem icon={Home} label="Домашний" value={user.phone_home} />
        <ContactItem icon={Mail} label="Email" value={user.email} isEmail />
      </div>
    </div>
  );
};
