import { useState } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Megaphone,
  Calendar,
  User,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { useData } from "../../context/DataProvider";
import { Modal } from "./Modal";
import { AnnouncementEditor } from "./AnnouncementEditor";

/**
 * Управление объявлениями
 */
export const AnnouncementsManager = () => {
  const {
    announcements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);

  const handleAdd = () => {
    setEditingAnnouncement(null);
    setIsModalOpen(true);
  };

  const handleEdit = (announcement) => {
    setEditingAnnouncement(announcement);
    setIsModalOpen(true);
  };

  const handleDelete = (announcement) => {
    if (window.confirm(`Удалить объявление "${announcement.title}"?`)) {
      deleteAnnouncement(announcement.id);
    }
  };

  const handleToggleActive = (announcement) => {
    updateAnnouncement(announcement.id, { active: !announcement.active });
  };

  const handleSave = (announcementData) => {
    if (editingAnnouncement) {
      updateAnnouncement(editingAnnouncement.id, announcementData);
    } else {
      addAnnouncement(announcementData);
    }
    setIsModalOpen(false);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    return date.toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const sortedAnnouncements = [...announcements].sort(
    (a, b) => (a.sort || 0) - (b.sort || 0),
  );

  return (
    <div>
      {/* Заголовок */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">
          Объявления ({announcements.length})
        </h2>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Добавить объявление
        </button>
      </div>

      {/* Список объявлений */}
      {sortedAnnouncements.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center text-gray-500">
          Объявления не найдены. Добавьте первое объявление.
        </div>
      ) : (
        <div className="space-y-3">
          {sortedAnnouncements.map((announcement) => (
            <div
              key={announcement.id}
              className={`bg-white border border-gray-200 rounded-lg p-4 ${
                !announcement.active ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                <Megaphone className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />

                <div className="flex-1 min-w-0">
                  {/* Заголовок и автор */}
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-gray-900">
                      {announcement.title}
                    </span>
                    <span className="text-sm text-gray-500">
                      от {announcement.author}
                    </span>
                  </div>

                  {/* Даты */}
                  <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
                    <Calendar className="w-3 h-3" />
                    <span>
                      {formatDate(announcement.startDate)} —{" "}
                      {formatDate(announcement.endDate)}
                    </span>
                  </div>

                  {/* Текст (превью) */}
                  <div
                    className="text-sm text-gray-700 line-clamp-2"
                    dangerouslySetInnerHTML={{ __html: announcement.text }}
                  />
                </div>

                {/* Действия */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleToggleActive(announcement)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
                      announcement.active
                        ? "bg-green-100 text-green-700 hover:bg-green-200"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                    title={
                      announcement.active ? "Деактивировать" : "Активировать"
                    }
                  >
                    {announcement.active ? (
                      <ToggleRight className="w-4 h-4" />
                    ) : (
                      <ToggleLeft className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => handleEdit(announcement)}
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    title="Редактировать"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(announcement)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                    title="Удалить"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Модальное окно */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          editingAnnouncement
            ? "Редактировать объявление"
            : "Добавить объявление"
        }
      >
        <AnnouncementEditor
          announcement={editingAnnouncement}
          announcements={announcements}
          onSave={handleSave}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};
