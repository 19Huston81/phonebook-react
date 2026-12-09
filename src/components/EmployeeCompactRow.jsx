import { Mail, Smartphone, Building2, Check } from "lucide-react";
import { useState } from "react";
import { FavoriteButton } from "./FavoriteButton";

/**
 * Компактная строка для режима "Список"
 */
export const EmployeeCompactRow = ({ user, isFavorite, onToggleFavorite }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async (text) => {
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
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Ошибка копирования:", err);
    }
  };

  return (
    <div className="flex items-center gap-3 px-3 py-2 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 border-b border-gray-100 dark:border-gray-700 transition-colors">
      {/* ФИО и должность + кнопка избранного */}
      <div className="flex-1 min-w-0 flex items-center gap-2">
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
            {user.fio || "—"}
          </div>
          {user.position && (
            <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {user.position}
            </div>
          )}
        </div>
        {onToggleFavorite && (
          <FavoriteButton
            isFavorite={isFavorite}
            onToggle={() => onToggleFavorite(user.id)}
            size="sm"
          />
        )}
      </div>

      {/* Телефоны и email в одну строку */}
      <div className="flex items-center gap-3 text-xs flex-shrink-0">
        {user.phone_local && (
          <span className="inline-flex items-center gap-1 text-gray-700 dark:text-gray-300">
            <Building2 className="w-3 h-3 text-gray-400 dark:text-gray-500" />
            {user.phone_local}
          </span>
        )}

        {user.phone_mobile && (
          <a
            href={`tel:${user.phone_mobile.replace(/[\s()-]/g, "")}`}
            className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium"
          >
            <Smartphone className="w-3 h-3" />
            {user.phone_mobile}
          </a>
        )}

        {user.email && (
          <button
            onClick={() => copyToClipboard(user.email)}
            className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium"
            title="Нажмите, чтобы скопировать"
          >
            <Mail className="w-3 h-3" />
            {user.email}
            {copied && (
              <Check className="w-3 h-3 text-green-600 dark:text-green-400" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};
