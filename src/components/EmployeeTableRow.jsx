import { Mail, Phone, Smartphone, Building2 } from "lucide-react";
import { useState } from "react";
import { FavoriteButton } from "./FavoriteButton";

/**
 * Строка таблицы для режима "Таблица"
 */
export const EmployeeTableRow = ({ user, isFavorite, onToggleFavorite }) => {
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
    <tr className="hover:bg-blue-50/50 border-b border-gray-100 transition-colors">
      {/* ФИО + кнопка избранного */}
      <td className="px-3 py-2.5">
        <div className="flex items-center gap-2">
          <div className="text-sm font-medium text-gray-900">
            {user.fio || "—"}
          </div>
          {onToggleFavorite && (
            <FavoriteButton
              isFavorite={isFavorite}
              onToggle={() => onToggleFavorite(user.id)}
              size="sm"
            />
          )}
        </div>
      </td>

      {/* Должность */}
      <td className="px-3 py-2.5 text-sm text-gray-600">
        {user.position || "—"}
      </td>

      {/* Местный */}
      <td className="px-3 py-2.5 text-center">
        {user.phone_local ? (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-gray-800">
            <Building2 className="w-3 h-3 text-gray-400" />
            {user.phone_local}
          </span>
        ) : (
          <span className="text-gray-300">—</span>
        )}
      </td>

      {/* Мобильный */}
      <td className="px-3 py-2.5">
        {user.phone_mobile ? (
          <a
            href={`tel:${user.phone_mobile.replace(/[\s()-]/g, "")}`}
            className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline font-medium"
          >
            <Smartphone className="w-3 h-3" />
            {user.phone_mobile}
          </a>
        ) : (
          <span className="text-gray-300">—</span>
        )}
      </td>

      {/* Email */}
      <td className="px-3 py-2.5">
        {user.email ? (
          <button
            onClick={() => copyToClipboard(user.email)}
            className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline font-medium"
            title="Нажмите, чтобы скопировать"
          >
            <Mail className="w-3 h-3" />
            {user.email}
            {copied && <span className="text-green-600">✓</span>}
          </button>
        ) : (
          <span className="text-gray-300">—</span>
        )}
      </td>
    </tr>
  );
};
