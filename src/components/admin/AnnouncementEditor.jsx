import { useState, useEffect, useRef } from "react";
import {
  Bold,
  Italic,
  Underline,
  Type,
  Link as LinkIcon,
  Unlink,
} from "lucide-react";

/**
 * Редактор объявлений с поддержкой форматирования
 */
export const AnnouncementEditor = ({
  announcement,
  announcements = [],
  onSave,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    text: "",
    active: true,
    startDate: "",
    endDate: "",
    sort: "",
  });

  const editorRef = useRef(null);

  // Инициализация формы при открытии модального окна
  useEffect(() => {
    if (announcement) {
      setFormData({
        title: announcement.title || "",
        author: announcement.author || "",
        text: announcement.text || "",
        active: announcement.active !== undefined ? announcement.active : true,
        startDate: announcement.startDate || "",
        endDate: announcement.endDate || "",
        sort: announcement.sort || "",
      });
    } else {
      setFormData({
        title: "",
        author: "",
        text: "",
        active: true,
        startDate: "",
        endDate: "",
        sort: "",
      });
    }
  }, [announcement]);

  // Устанавливаем HTML в редактор ТОЛЬКО при смене объявления (открытие модалки)
  useEffect(() => {
    if (editorRef.current) {
      if (announcement) {
        editorRef.current.innerHTML = announcement.text || "";
      } else {
        editorRef.current.innerHTML = "";
      }
    }
  }, [announcement]);

  const execCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    // После применения формата обновляем состояние
    if (editorRef.current) {
      setFormData((prev) => ({ ...prev, text: editorRef.current.innerHTML }));
    }
    // Возвращаем фокус в редактор
    editorRef.current?.focus();
  };

  const insertLink = () => {
    const selection = window.getSelection();
    const selectedText = selection.toString();

    // Если нет выделения — предупреждаем
    if (!selectedText) {
      alert("Выделите текст, который должен стать ссылкой");
      return;
    }

    const url = prompt("Введите URL ссылки:", "https://");
    if (!url) return;

    // Применяем команду создания ссылки
    document.execCommand("createLink", false, url);

    // Делаем ссылку открывающейся в новой вкладке и подчёркнутой
    const range = selection.getRangeAt(0);
    let node = range.startContainer;
    while (node && node.nodeType !== 1) {
      node = node.parentNode;
    }
    if (node && node.tagName === "A") {
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener noreferrer");
      node.style.color = "#2563eb"; // blue-600
      node.style.textDecoration = "underline";
    }

    // Обновляем состояние
    if (editorRef.current) {
      setFormData((prev) => ({ ...prev, text: editorRef.current.innerHTML }));
    }
    editorRef.current?.focus();
  };

  const removeLink = () => {
    document.execCommand("unlink", false, null);
    if (editorRef.current) {
      setFormData((prev) => ({ ...prev, text: editorRef.current.innerHTML }));
    }
    editorRef.current?.focus();
  };

  const handleEditorInput = () => {
    if (editorRef.current) {
      // Просто читаем HTML, не перезаписывая его!
      setFormData((prev) => ({ ...prev, text: editorRef.current.innerHTML }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert("Введите заголовок объявления");
      return;
    }

    if (!formData.author.trim()) {
      alert("Введите автора объявления");
      return;
    }

    const finalData = {
      ...formData,
      sort:
        !formData.sort || Number(formData.sort) === 0
          ? announcements.length > 0
            ? Math.max(...announcements.map((a) => a.sort || 0)) + 10
            : 10
          : parseInt(formData.sort),
    };

    onSave(finalData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Заголовок */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Заголовок <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Введите заголовок объявления"
          required
        />
      </div>

      {/* Автор */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Автор <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.author}
          onChange={(e) => setFormData({ ...formData, author: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Иванов И.И."
          required
        />
      </div>

      {/* Текст объявления с форматированием */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Текст объявления
        </label>

        {/* Панель инструментов */}
        <div className="border border-gray-300 rounded-t-lg bg-gray-50 p-2 flex items-center gap-1 flex-wrap">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("bold")}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
            title="Жирный (Ctrl+B)"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("italic")}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
            title="Курсив (Ctrl+I)"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("underline")}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
            title="Подчёркнутый (Ctrl+U)"
          >
            <Underline className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          <select
            onMouseDown={(e) => e.preventDefault()}
            onChange={(e) => execCommand("fontSize", e.target.value)}
            className="px-2 py-1 text-xs border border-gray-300 rounded bg-white"
            defaultValue=""
          >
            <option value="" disabled>
              Размер
            </option>
            <option value="1">Мелкий</option>
            <option value="3">Обычный</option>
            <option value="5">Крупный</option>
            <option value="7">Очень крупный</option>
          </select>
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          <input
            type="color"
            onMouseDown={(e) => e.preventDefault()}
            onChange={(e) => execCommand("foreColor", e.target.value)}
            className="w-8 h-8 cursor-pointer border-0 p-0"
            title="Цвет текста"
          />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("removeFormat")}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors text-xs"
            title="Очистить форматирование"
          >
            <Type className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={insertLink}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
            title="Вставить ссылку (выделите текст)"
          >
            <LinkIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={removeLink}
            className="p-1.5 hover:bg-gray-200 rounded transition-colors"
            title="Удалить ссылку"
          >
            <Unlink className="w-4 h-4" />
          </button>{" "}
          {/* <-- ИСПРАВЛЕНО: добавлена закрывающая скобка > */}
        </div>

        {/* Редактор */}
        <div
          ref={editorRef}
          contentEditable
          onInput={handleEditorInput}
          className="border border-t-0 border-gray-300 rounded-b-lg p-3 min-h-[200px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset bg-white"
          style={{ minHeight: "160px" }}
        />
      </div>

      {/* Активность */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="active"
          checked={formData.active}
          onChange={(e) =>
            setFormData({ ...formData, active: e.target.checked })
          }
          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
        />
        <label htmlFor="active" className="text-sm font-medium text-gray-700">
          Активно
        </label>
      </div>

      {/* Даты */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Дата начала
          </label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) =>
              setFormData({ ...formData, startDate: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Дата окончания
          </label>
          <input
            type="date"
            value={formData.endDate}
            onChange={(e) =>
              setFormData({ ...formData, endDate: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Сортировка */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Порядок
        </label>
        <input
          type="number"
          value={formData.sort}
          onChange={(e) => setFormData({ ...formData, sort: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Авто (оставьте пустым)"
        />
      </div>

      {/* Кнопки */}
      <div className="flex gap-2 pt-4 border-t border-gray-200">
        <button
          type="submit"
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          {announcement ? "Сохранить" : "Добавить"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
        >
          Отмена
        </button>
      </div>
    </form>
  );
};
