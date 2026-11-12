# 📘 Полная инструкция по развёртыванию телефонного справочника

> **Цель:** Развернуть приложение на новом компьютере с Windows + IIS так, чтобы оно работало автономно и автоматически запускалось при старте системы.

---

## 📋 Общая схема

```
Новый компьютер (Windows + IIS)
├── Фронтенд (собранный React) — статические файлы
├── Node-сервер — API для чтения/записи JSON
├── IIS — reverse proxy для /api/* на Node
└── PM2 — автозапуск Node-сервера
```

---

## 🔹 ЭТАП 1. Подготовка нового компьютера

### 1.1. Включить IIS

- [ ] Открыть **"Панель управления"** → **"Программы и компоненты"** → **"Включение или отключение компонентов Windows"**
- [ ] Поставить галочки:
  - **Интернет-службы (IIS)** → все основные компоненты
  - **Средства управления веб-сервером** → **Службы управления IIS**
- [ ] Нажать **ОК**, дождаться установки, перезагрузить компьютер при необходимости

### 1.2. Установить Node.js

- [ ] Скачать LTS-версию с [https://nodejs.org](https://nodejs.org) (рекомендуется 20.x или новее)
- [ ] Запустить установщик, оставить все опции по умолчанию
- [ ] Проверить в командной строке:
  ```bash
  node --version
  npm --version
  ```
  Должны отобразиться версии.

### 1.3. Установить модули IIS для reverse proxy

- [ ] Скачать и установить **URL Rewrite Module**: [https://www.iis.net/downloads/microsoft/url-rewrite](https://www.iis.net/downloads/microsoft/url-rewrite)
- [ ] Скачать и установить **Application Request Routing (ARR)**: [https://www.iis.net/downloads/microsoft/application-request-routing](https://www.iis.net/downloads/microsoft/application-request-routing)
- [ ] В ARR установить также **External Dependencies** (предлагается при установке)

### 1.4. Включить проксирование в ARR

- [ ] Открыть **Диспетчер служб IIS**
- [ ] Кликнуть на корень сервера (самый верхний узел)
- [ ] Открыть **"Application Request Routing Cache"**
- [ ] В правой панели нажать **"Server Proxy Settings..."**
- [ ] Поставить галочку **"Enable proxy"**
- [ ] Нажать **"Apply"**

---

## 🔹 ЭТАП 2. Сборка проекта на машине разработки

### 2.1. Собрать фронтенд

- [ ] В папке проекта выполнить:
  ```bash
  npm run build
  ```
- [ ] Убедиться, что создалась папка `dist/` со статическими файлами

### 2.2. Подготовить файлы для копирования

Нужно скопировать на сервер:

- [ ] Содержимое папки `dist/` (фронтенд)
- [ ] Папку `server/` (Node-сервер)

> ⚠️ **Важно:** Исходный код React (`src/`) на сервере не нужен.

---

## 🔹 ЭТАП 3. Создание структуры папок на сервере

### 3.1. Создать корневую папку

- [ ] Открыть командную строку **от имени администратора**
- [ ] Выполнить:
  ```bash
  mkdir C:\inetpub\wwwroot\sprav
  mkdir C:\inetpub\wwwroot\sprav\server
  mkdir C:\inetpub\wwwroot\sprav\server\logs
  ```

### 3.2. Скопировать файлы

- [ ] Скопировать **всё содержимое** `dist/` в `C:\inetpub\wwwroot\sprav\` (в корень, не в подпапку)
- [ ] Скопировать папку `server/` в `C:\inetpub\wwwroot\sprav\server\`

Итоговая структура:

```
C:\inetpub\wwwroot\sprav\
├── index.html
├── assets\
├── data\
│   ├── filials.json
│   ├── departments.json
│   └── users.json
├── logo.png
├── server\
│   ├── index.js
│   ├── package.json
│   └── logs\
└── web.config  (создадим на шаге 5)
```

---

## 🔹 ЭТАП 4. Настройка Node-сервера

### 4.1. Обновить путь к данным

- [ ] Открыть `C:\inetpub\wwwroot\sprav\server\index.js`
- [ ] Найти строку:
  ```javascript
  const DATA_DIR = path.join(__dirname, "..", "public", "data");
  ```
- [ ] Заменить на:
  ```javascript
  const DATA_DIR = path.join(__dirname, "..", "data");
  ```

### 4.2. Установить зависимости

- [ ] Выполнить в командной строке:
  ```bash
  cd C:\inetpub\wwwroot\sprav\server
  npm install
  ```

### 4.3. Проверить запуск сервера (вручную)

- [ ] Выполнить:
  ```bash
  npm start
  ```
- [ ] Должно появиться сообщение:
  ```
  📞 Сервер справочника запущен
  🔗 Порт: http://localhost:3001
  ```
- [ ] Проверить в браузере: `http://localhost:3001/api/health`
  - Должен вернуться JSON: `{"status":"ok",...}`
- [ ] Остановить сервер: `Ctrl + C`

---

## 🔹 ЭТАП 5. Настройка IIS

### 5.1. Создать `web.config`

- [ ] Создать файл `C:\inetpub\wwwroot\sprav\web.config` со следующим содержимым:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>

    <rewrite>
      <rules>

        <!-- Проксирование /api/* на Node-сервер -->
        <rule name="Proxy API to Node" stopProcessing="true">
          <match url="^api/(.*)" />
          <action type="Rewrite" url="http://localhost:3001/api/{R:1}" />
        </rule>

        <!-- Все остальные запросы → на фронтенд -->
        <rule name="Frontend Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/index.html" />
        </rule>

      </rules>
    </rewrite>

    <staticContent>
      <remove fileExtension=".json" />
      <mimeMap fileExtension=".json" mimeType="application/json" />
      <remove fileExtension=".js" />
      <mimeMap fileExtension=".js" mimeType="application/javascript" />
      <remove fileExtension=".css" />
      <mimeMap fileExtension=".css" mimeType="text/css" />
    </staticContent>

    <defaultDocument>
      <files>
        <clear />
        <add value="index.html" />
      </files>
    </defaultDocument>

    <urlCompression doStaticCompression="true" doDynamicCompression="true" />

  </system.webServer>
</configuration>
```

### 5.2. Создать сайт в IIS

- [ ] Открыть **Диспетчер служб IIS**
- [ ] Щёлкнуть правой кнопкой на **"Сайты"** → **"Добавить сайт..."**
- [ ] Заполнить:
  - **Имя сайта:** `SpravPhonebook`
  - **Физический путь:** `C:\inetpub\wwwroot\sprav`
  - **Тип:** `http`
  - **Порт:** `80` (или другой свободный)
  - **Имя узла:** `sprav.local` (или оставить пустым)
- [ ] Нажать **ОК**

### 5.3. Настроить права доступа

- [ ] Щёлкнуть правой кнопкой на папке `C:\inetpub\wwwroot\sprav\` → **"Свойства"**
- [ ] Вкладка **"Безопасность"** → **"Изменить..."** → **"Добавить..."**
- [ ] Ввести: `IIS_IUSRS` → **"Проверить имена"** → **ОК**
- [ ] Дать права: **Чтение и выполнение**, **Чтение**, **Запись**
- [ ] Нажать **"Применить"**

> ⚠️ Права на запись нужны, чтобы сервер мог сохранять изменения в `data/*.json`.

---

## 🔹 ЭТАП 6. Первичная проверка

- [ ] Открыть в браузере: `http://sprav.local/` (или `http://localhost/`)
- [ ] Должен открыться справочник
- [ ] Проверить API через IIS: `http://sprav.local/api/health`
- [ ] Перейти в админку: `http://sprav.local/admin`
- [ ] Внести изменение → должен появиться индикатор **"✓ Сохранено"**
- [ ] Проверить, что изменения сохранились в `C:\inetpub\wwwroot\sprav\data\users.json`

> ⚠️ На этом этапе сервер запускается вручную (`npm start`). Переходим к автозапуску.

---

## 🔹 ЭТАП 7. Установка и настройка PM2

### 7.1. Установить PM2

- [ ] Выполнить в командной строке:
  ```bash
  npm install -g pm2
  ```
- [ ] Проверить:
  ```bash
  pm2 --version
  ```

### 7.2. Создать конфигурацию PM2

- [ ] Создать файл `C:\inetpub\wwwroot\sprav\server\ecosystem.config.js`:

```javascript
module.exports = {
  apps: [
    {
      name: "phonebook-server",
      script: "index.js",
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        PORT: 3001,
      },
      error_file: "logs/error.log",
      out_file: "logs/out.log",
      log_file: "logs/combined.log",
      time: true,
    },
  ],
};
```

### 7.3. Запустить сервер через PM2

- [ ] Остановить сервер, если он запущен вручную (`Ctrl + C`)
- [ ] Выполнить:
  ```bash
  cd C:\inetpub\wwwroot\sprav\server
  pm2 start ecosystem.config.js
  ```
- [ ] Проверить статус:
  ```bash
  pm2 status
  ```
  Должен быть статус `online`
- [ ] Проверить логи:
  ```bash
  pm2 logs phonebook-server
  ```

### 7.4. Настроить автозапуск при старте Windows

- [ ] Установить вспомогательный пакет:
  ```bash
  npm install -g pm2-windows-startup
  ```
- [ ] Зарегистрировать автозапуск:
  ```bash
  pm2-startup install
  ```
- [ ] Сохранить текущий список процессов:
  ```bash
  pm2 save
  ```

> 💡 Альтернатива: можно вручную создать задачу в **Планировщике задач Windows** с триггером **"При запуске"** и действием `pm2 resurrect`.

---

## 🔹 ЭТАП 8. Финальная проверка

### 8.1. Перезагрузка системы

- [ ] Перезагрузить компьютер
- [ ] Дождаться загрузки Windows
- [ ] Выполнить:
  ```bash
  pm2 status
  ```
  Должен быть статус `online`

### 8.2. Проверка функционала

- [ ] Открыть `http://sprav.local/` — справочник работает ✅
- [ ] Открыть админку, внести изменение → автосохранение работает ✅
- [ ] Нажать **"Резервная копия"** → в `data_backup/` появилась новая папка ✅
- [ ] Остановить процесс: `pm2 stop phonebook-server`
- [ ] Подождать 5 секунд, проверить: `pm2 status` → должен снова быть `online` (autorestart) ✅

---

## 🛠 Полезные команды PM2

| Команда                        | Назначение                        |
| ------------------------------ | --------------------------------- |
| `pm2 status`                   | Статус всех процессов             |
| `pm2 logs`                     | Логи всех процессов               |
| `pm2 logs phonebook-server`    | Логи конкретного процесса         |
| `pm2 restart phonebook-server` | Перезапустить                     |
| `pm2 stop phonebook-server`    | Остановить                        |
| `pm2 delete phonebook-server`  | Удалить из списка                 |
| `pm2 monit`                    | Мониторинг в реальном времени     |
| `pm2 save`                     | Сохранить список процессов        |
| `pm2 resurrect`                | Восстановить сохранённые процессы |

---

## ⚠️ Типичные проблемы и решения

### Проблема 1: Ошибка 502 Bad Gateway при обращении к `/api/*`

**Причина:** Node-сервер не запущен или PM2 не запустился после перезагрузки.

**Решение:**

```bash
pm2 status
pm2 restart phonebook-server
pm2 logs phonebook-server
```

### Проблема 2: Ошибка MIME-типа для `.js` и `.css`

**Причина:** В `web.config` не указаны MIME-типы или файлы лежат не в корне.

**Решение:** Убедиться, что `index.html` и папка `assets/` лежат в `C:\inetpub\wwwroot\sprav\` (не в подпапке `www/`).

### Проблема 3: Ошибка копирования email (clipboard API)

**Причина:** Сайт открыт по `http://`, а не `https://`.

**Решение:** Уже решено в коде — используется фолбэк через `document.execCommand('copy')`. Ничего делать не нужно.

### Проблема 4: Сервер не сохраняет изменения (ошибка прав доступа)

**Причина:** У `IIS_IUSRS` нет прав на запись в папку `data/`.

**Решение:** Повторить шаг 5.3 (настройка прав доступа).

### Проблема 5: PM2 не запускается после перезагрузки

**Причина:** Не выполнена команда `pm2 save` после `pm2-startup install`.

**Решение:**

```bash
pm2 start ecosystem.config.js
pm2 save
```

### Проблема 6: Порт 3001 занят

**Причина:** Другой процесс использует порт.

**Решение:**

- Найти процесс: `netstat -ano | findstr :3001`
- Либо изменить порт в `ecosystem.config.js` и `web.config`

---

## ✅ Финальный чек-лист

- [ ] IIS установлен и настроен
- [ ] Node.js установлен
- [ ] URL Rewrite + ARR установлены
- [ ] Проксирование ARR включено
- [ ] Файлы скопированы в `C:\inetpub\wwwroot\sprav\`
- [ ] `DATA_DIR` в `server/index.js` обновлён
- [ ] `npm install` выполнен в папке `server/`
- [ ] `web.config` создан
- [ ] Сайт создан в IIS
- [ ] Права доступа настроены
- [ ] PM2 установлен
- [ ] Сервер запущен через PM2
- [ ] Автозапуск настроен (`pm2-startup install` + `pm2 save`)
- [ ] После перезагрузки сервер работает автоматически
- [ ] Справочник открывается
- [ ] Автосохранение работает
- [ ] Резервная копия создаётся

---

## 📞 Если что-то пошло не так

Логи для диагностики:

- **PM2:** `pm2 logs phonebook-server`
- **IIS:** `C:\inetpub\logs\LogFiles\W3SVC*\`
- **Сервер:** `C:\inetpub\wwwroot\sprav\server\logs\`

---

🎉 **Готово!** После выполнения всех пунктов у вас будет полностью автономный справочник с автозапуском.
