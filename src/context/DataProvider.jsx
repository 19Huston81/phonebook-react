import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import {
  fetchAllData,
  saveDataToServer,
  createBackupOnServer,
} from "../utils/api";

const DataContext = createContext();

/**
 * Провайдер данных справочника с автоматическим сохранением
 */
export const DataProvider = ({ children }) => {
  const [filials, setFilials] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dataSource, setDataSource] = useState("server");

  // Состояние автосохранения
  const [saveStatus, setSaveStatus] = useState("idle"); // 'idle' | 'saving' | 'saved' | 'error'
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const saveTimerRef = useRef(null);
  const isInitialLoadRef = useRef(true);

  // Ref для хранения актуальных данных (гарантирует отсутствие stale closures в setTimeout)
  const dataRef = useRef({
    filials: [],
    departments: [],
    users: [],
    announcements: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      const serverData = await fetchAllData();

      if (serverData) {
        setFilials(serverData.filials);
        setDepartments(serverData.departments);
        setUsers(serverData.users);
        setAnnouncements(serverData.announcements || []);

        // Синхронно обновляем ref
        dataRef.current = {
          filials: serverData.filials,
          departments: serverData.departments,
          users: serverData.users,
          announcements: serverData.announcements || [],
        };

        setDataSource("server");
        console.log("✓ Данные загружены с сервера");
      } else {
        await loadStaticData();
        setDataSource("static");
        console.log("✓ Данные загружены из статических файлов");
      }
    } catch (err) {
      console.error("Ошибка загрузки данных:", err);
      setError("Не удалось загрузить данные справочника");
    } finally {
      setLoading(false);
      setTimeout(() => {
        isInitialLoadRef.current = false;
      }, 100);
    }
  };

  const loadStaticData = async () => {
    const [filialsRes, departmentsRes, usersRes, announcementsRes] =
      await Promise.all([
        fetch("/data/filials.json"),
        fetch("/data/departments.json"),
        fetch("/data/users.json"),
        fetch("/data/announcements.json").catch(() => ({
          ok: true,
          json: () => Promise.resolve([]),
        })),
      ]);

    if (!filialsRes.ok || !departmentsRes.ok || !usersRes.ok) {
      throw new Error("Ошибка загрузки статических данных");
    }

    const [filialsData, departmentsData, usersData] = await Promise.all([
      filialsRes.json(),
      departmentsRes.json(),
      usersRes.json(),
    ]);

    const announcementsData = announcementsRes.ok
      ? await announcementsRes.json()
      : [];

    setFilials(filialsData);
    setDepartments(departmentsData);
    setUsers(usersData);
    setAnnouncements(announcementsData);

    // Синхронно обновляем ref
    dataRef.current = {
      filials: filialsData,
      departments: departmentsData,
      users: usersData,
      announcements: announcementsData,
    };
  };

  // ===== Автосохранение с debounce =====
  const triggerAutoSave = useCallback(() => {
    if (isInitialLoadRef.current) return;
    if (dataSource !== "server") return;

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(async () => {
      setSaveStatus("saving");

      // ИСПОЛЬЗУЕМ dataRef.current, чтобы получить самые свежие данные
      const result = await saveDataToServer(dataRef.current);

      if (result.success) {
        setSaveStatus("saved");
        setLastSavedAt(new Date());
        console.log("✓ Данные автоматически сохранены");
      } else {
        setSaveStatus("error");
        console.error("✗ Ошибка автосохранения:", result.message);
      }

      setTimeout(() => {
        setSaveStatus("idle");
      }, 3000);
    }, 1500);
  }, [dataSource]); // Зависимости уменьшены, так как мы читаем из ref

  useEffect(() => {
    triggerAutoSave();
  }, [filials, departments, users, announcements, dataSource]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  // Ручное сохранение (для кнопки "Резервная копия")
  const manualSave = async () => {
    setSaveStatus("saving");

    // ИСПОЛЬЗУЕМ dataRef.current
    const result = await saveDataToServer(dataRef.current);

    if (result.success) {
      setSaveStatus("saved");
      setLastSavedAt(new Date());
    } else {
      setSaveStatus("error");
    }

    setTimeout(() => {
      setSaveStatus("idle");
    }, 3000);

    return result;
  };

  const createBackup = async () => {
    return await createBackupOnServer();
  };

  // ===== CRUD для филиалов =====
  const addFilial = (filial) => {
    const newId =
      filials.length > 0 ? Math.max(...filials.map((f) => f.id)) + 1 : 1;
    const newFilial = { ...filial, id: newId };
    const newData = [...filials, newFilial];
    setFilials(newData);
    dataRef.current.filials = newData;
    return newFilial;
  };

  const updateFilial = (id, updatedData) => {
    const newData = filials.map((f) =>
      f.id === id ? { ...f, ...updatedData } : f,
    );
    setFilials(newData);
    dataRef.current.filials = newData;
  };

  const deleteFilial = (id) => {
    const newData = filials.filter((f) => f.id !== id);
    setFilials(newData);
    dataRef.current.filials = newData;
  };

  // ===== CRUD для отделов =====
  const addDepartment = (department) => {
    const newId =
      departments.length > 0
        ? Math.max(...departments.map((d) => d.id)) + 1
        : 1;
    const newDepartment = { ...department, id: newId };
    const newData = [...departments, newDepartment];
    setDepartments(newData);
    dataRef.current.departments = newData;
    return newDepartment;
  };

  const updateDepartment = (id, updatedData) => {
    const newData = departments.map((d) =>
      d.id === id ? { ...d, ...updatedData } : d,
    );
    setDepartments(newData);
    dataRef.current.departments = newData;
  };

  const deleteDepartment = (id) => {
    const newData = departments.filter((d) => d.id !== id);
    setDepartments(newData);
    dataRef.current.departments = newData;
  };

  // ===== CRUD для пользователей =====
  const addUser = (user) => {
    const newId =
      users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1;
    const newUser = { ...user, id: newId };
    const newData = [...users, newUser];
    setUsers(newData);
    dataRef.current.users = newData;
    return newUser;
  };

  const updateUser = (id, updatedData) => {
    const newData = users.map((u) =>
      u.id === id ? { ...u, ...updatedData } : u,
    );
    setUsers(newData);
    dataRef.current.users = newData;
  };

  const deleteUser = (id) => {
    const newData = users.filter((u) => u.id !== id);
    setUsers(newData);
    dataRef.current.users = newData;
  };

  // ===== CRUD для объявлений =====
  const addAnnouncement = (announcement) => {
    const newId =
      announcements.length > 0
        ? Math.max(...announcements.map((a) => a.id)) + 1
        : 1;
    const newAnnouncement = { ...announcement, id: newId };
    const newData = [...announcements, newAnnouncement];
    setAnnouncements(newData);
    dataRef.current.announcements = newData;
    return newAnnouncement;
  };

  const updateAnnouncement = (id, updatedData) => {
    const newData = announcements.map((a) =>
      a.id === id ? { ...a, ...updatedData } : a,
    );
    setAnnouncements(newData);
    dataRef.current.announcements = newData;
  };

  const deleteAnnouncement = (id) => {
    const newData = announcements.filter((a) => a.id !== id);
    setAnnouncements(newData);
    dataRef.current.announcements = newData;
  };

  // Массовое обновление всех данных
  const setAllData = (data) => {
    setFilials(data.filials);
    setDepartments(data.departments);
    setUsers(data.users);
    setAnnouncements(data.announcements || []);
    dataRef.current = {
      filials: data.filials,
      departments: data.departments,
      users: data.users,
      announcements: data.announcements || [],
    };
  };

  const value = {
    filials,
    departments,
    users,
    announcements,
    loading,
    error,
    dataSource,
    saveStatus,
    lastSavedAt,
    setAllData,
    addFilial,
    updateFilial,
    deleteFilial,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    addUser,
    updateUser,
    deleteUser,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    manualSave,
    createBackup,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => useContext(DataContext);
