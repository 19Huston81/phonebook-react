/**
 * Простой API-сервер для чтения и записи данных справочника
 * Работает с JSON-файлами в папке ../public/data/
 */

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3001;

// Папка с данными (относительно папки server/)
const DATA_DIR = path.join(__dirname, "..", "public", "data");

// Настройки файлов
const FILES = {
  filials: "filials.json",
  departments: "departments.json",
  users: "users.json",
  announcements: "announcements.json",
};

// Middleware
app.use(cors()); // Разрешаем запросы с других доменов (для разработки)
app.use(express.json({ limit: "10mb" })); // Увеличиваем лимит для больших данных

// Вспомогательная функция чтения файла
const readJsonFile = (filename) => {
  const filePath = path.join(DATA_DIR, filename);
  try {
    const content = fs.readFileSync(filePath, "utf8");
    return JSON.parse(content);
  } catch (err) {
    console.error(`Ошибка чтения файла ${filename}:`, err.message);
    return null;
  }
};

// Вспомогательная функция записи файла
const writeJsonFile = (filename, data) => {
  const filePath = path.join(DATA_DIR, filename);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch (err) {
    console.error(`Ошибка записи файла ${filename}:`, err.message);
    return false;
  }
};

// ============================================
// Эндпоинты
// ============================================

/**
 * Проверка работоспособности сервера
 */
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    dataDir: DATA_DIR,
  });
});

/**
 * GET /api/data — получить все данные
 */
app.get("/api/data", (req, res) => {
  try {
    // Запрещаем кэширование API-ответов
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    res.setHeader("Surrogate-Control", "no-store");

    const filials = readJsonFile(FILES.filials, []);
    const departments = readJsonFile(FILES.departments, []);
    const users = readJsonFile(FILES.users, []);
    const announcements = readJsonFile(FILES.announcements, []);

    res.json({ filials, departments, users, announcements });
  } catch (err) {
    console.error("Ошибка чтения данных:", err);
    res.status(500).json({ error: "Ошибка чтения данных" });
  }
});

/**
 * POST /api/data — сохранить все данные
 */
app.post("/api/data", (req, res) => {
  try {
    const { filials, departments, users, announcements } = req.body;

    if (
      !Array.isArray(filials) ||
      !Array.isArray(departments) ||
      !Array.isArray(users)
    ) {
      return res.status(400).json({
        error: "Неверный формат данных",
      });
    }

    // announcements может отсутствовать (для обратной совместимости)
    const announcementsData = Array.isArray(announcements) ? announcements : [];

    const success1 = writeJsonFile(FILES.filials, filials);
    const success2 = writeJsonFile(FILES.departments, departments);
    const success3 = writeJsonFile(FILES.users, users);
    const success4 = writeJsonFile(FILES.announcements, announcementsData);

    if (!success1 || !success2 || !success3 || !success4) {
      return res.status(500).json({ error: "Ошибка записи файлов" });
    }

    res.json({
      success: true,
      message: "Данные успешно сохранены",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Ошибка сохранения данных:", err);
    res.status(500).json({ error: "Внутренняя ошибка сервера" });
  }
});

/**
 * POST /api/backup — создать резервную копию без изменения данных
 */
app.post("/api/backup", (req, res) => {
  const result = createBackup();

  if (!result.success) {
    return res.status(500).json({
      error: `Не удалось создать резервную копию: ${result.error}`,
    });
  }

  res.json({
    success: true,
    message: "Резервная копия создана",
    timestamp: new Date().toISOString(),
  });
});

/**
 * Создание резервной копии перед записью
 */
function createBackup() {
  const backupDir = path.join(DATA_DIR, "..", "data_backup");
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupSubDir = path.join(backupDir, timestamp);

  try {
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    fs.mkdirSync(backupSubDir, { recursive: true });

    Object.values(FILES).forEach((filename) => {
      const source = path.join(DATA_DIR, filename);
      const target = path.join(backupSubDir, filename);
      if (fs.existsSync(source)) {
        fs.copyFileSync(source, target);
      }
    });

    console.log(`✓ Резервная копия создана: ${backupSubDir}`);
    return { success: true, path: backupSubDir };
  } catch (err) {
    console.error("Ошибка создания резервной копии:", err.message);
    return { success: false, error: err.message };
  }
}

// Запуск сервера
app.listen(PORT, () => {
  console.log("========================================");
  console.log("📞 Сервер справочника запущен");
  console.log(`🔗 Порт: http://localhost:${PORT}`);
  console.log(`📁 Папка с данными: ${DATA_DIR}`);
  console.log("========================================");
  console.log("Доступные эндпоинты:");
  console.log(`  GET  /api/health — проверка работы`);
  console.log(`  GET  /api/data   — получить все данные`);
  console.log(`  POST /api/data   — сохранить данные`);
  console.log(`  POST /api/backup — создать резервную копию`);
});
