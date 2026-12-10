import * as XLSX from "xlsx-js-style";

/**
 * Стили для Excel
 */
const styles = {
  header: {
    font: { bold: true, size: 14, color: { rgb: "FFFFFF" } },
    fill: { fgColor: { rgb: "2563EB" } }, // blue-600
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "1E40AF" } },
      bottom: { style: "thin", color: { rgb: "1E40AF" } },
      left: { style: "thin", color: { rgb: "1E40AF" } },
      right: { style: "thin", color: { rgb: "1E40AF" } },
    },
  },
  columnHeaders: {
    font: { bold: true, size: 10, color: { rgb: "1F2937" } },
    fill: { fgColor: { rgb: "E5E7EB" } }, // gray-200
    alignment: { horizontal: "center", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "9CA3AF" } },
      bottom: { style: "thin", color: { rgb: "9CA3AF" } },
      left: { style: "thin", color: { rgb: "9CA3AF" } },
      right: { style: "thin", color: { rgb: "9CA3AF" } },
    },
  },
  department: {
    font: { bold: true, size: 12, color: { rgb: "1E3A8A" } },
    fill: { fgColor: { rgb: "DBEAFE" } }, // blue-100
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "93C5FD" } },
      bottom: { style: "thin", color: { rgb: "93C5FD" } },
      left: { style: "thin", color: { rgb: "93C5FD" } },
      right: { style: "thin", color: { rgb: "93C5FD" } },
    },
  },
  subdepartment: {
    font: { bold: true, size: 11, color: { rgb: "1E40AF" } },
    fill: { fgColor: { rgb: "EFF6FF" } }, // blue-50
    alignment: { horizontal: "left", vertical: "center", indent: 1 },
    border: {
      top: { style: "thin", color: { rgb: "BFDBFE" } },
      bottom: { style: "thin", color: { rgb: "BFDBFE" } },
      left: { style: "thin", color: { rgb: "BFDBFE" } },
      right: { style: "thin", color: { rgb: "BFDBFE" } },
    },
  },
  employee: {
    font: { size: 10 },
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "E5E7EB" } },
      bottom: { style: "thin", color: { rgb: "E5E7EB" } },
      left: { style: "thin", color: { rgb: "E5E7EB" } },
      right: { style: "thin", color: { rgb: "E5E7EB" } },
    },
  },
  employeeAlt: {
    font: { size: 10 },
    fill: { fgColor: { rgb: "F9FAFB" } }, // gray-50
    alignment: { horizontal: "left", vertical: "center" },
    border: {
      top: { style: "thin", color: { rgb: "E5E7EB" } },
      bottom: { style: "thin", color: { rgb: "E5E7EB" } },
      left: { style: "thin", color: { rgb: "E5E7EB" } },
      right: { style: "thin", color: { rgb: "E5E7EB" } },
    },
  },
  empty: {},
};

/**
 * Экспортирует данные в Excel с форматированием
 */
export const exportToExcel = ({
  filials,
  departments,
  users,
  selectedFilialId,
  selectedDepartmentId,
}) => {
  const filial = filials.find((f) => f.id === selectedFilialId);
  if (!filial) {
    alert("Филиал не найден");
    return;
  }

  const filialDepartments = departments.filter(
    (d) => d.filial_id === selectedFilialId,
  );
  const parentDepartments = filialDepartments
    .filter((d) => d.parent_id === 0)
    .sort((a, b) => a.sort - b.sort);

  const targetDepartments = selectedDepartmentId
    ? parentDepartments.filter((d) => d.id === selectedDepartmentId)
    : parentDepartments;

  // Формируем данные с метками типов строк
  const rows = [];

  // Заголовок филиала
  rows.push({
    row: [filial.name, "", "", "", "", "", "", ""],
    type: "header",
    merge: true,
  });

  // Пустая строка
  rows.push({ row: ["", "", "", "", "", "", "", ""], type: "empty" });

  // Заголовки колонок
  rows.push({
    row: [
      "",
      "ФИО",
      "Должность",
      "Внутренний",
      "Городской",
      "Мобильный",
      "Домашний",
      "Email",
    ],
    type: "columnHeaders",
  });

  // Пустая строка перед отделами
  rows.push({ row: ["", "", "", "", "", "", "", ""], type: "empty" });

  // Проходим по отделам
  targetDepartments.forEach((parentDept) => {
    const childDepartments = filialDepartments
      .filter((d) => d.parent_id === parentDept.id)
      .sort((a, b) => a.sort - b.sort);

    const directUsers = users.filter(
      (u) => u.department_id === parentDept.id && u.active,
    );
    const usersFromNamelessChildren = childDepartments
      .filter((childDept) => !childDept.name)
      .flatMap((childDept) =>
        users.filter((u) => u.department_id === childDept.id && u.active),
      );

    const mergedUsers = [...directUsers, ...usersFromNamelessChildren].sort(
      (a, b) => a.sort - b.sort,
    );

    const allDepartmentsInGroup = [parentDept, ...childDepartments];
    const hasUsers = allDepartmentsInGroup.some((dept) =>
      users.some((u) => u.department_id === dept.id && u.active),
    );

    if (!hasUsers) return;

    // Заголовок отдела
    rows.push({
      row: [parentDept.name, "", "", "", "", "", "", ""],
      type: "department",
      merge: true,
    });

    // Сотрудники отдела
    let employeeIndex = 0;
    mergedUsers.forEach((user) => {
      rows.push({
        row: [
          "",
          user.fio || "",
          user.position || "",
          user.phone_local || "",
          user.phone_city || "",
          user.phone_mobile || "",
          user.phone_home || "",
          user.email || "",
        ],
        type: employeeIndex % 2 === 0 ? "employee" : "employeeAlt",
      });
      employeeIndex++;
    });

    // Подотделы с именем
    childDepartments.forEach((childDept) => {
      if (!childDept.name) return;

      const childUsers = users
        .filter((u) => u.department_id === childDept.id && u.active)
        .sort((a, b) => a.sort - b.sort);

      if (childUsers.length === 0) return;

      // Заголовок подотдела
      rows.push({
        row: [`  ${childDept.name}`, "", "", "", "", "", "", ""],
        type: "subdepartment",
        merge: true,
      });

      // Сотрудники подотдела
      childUsers.forEach((user) => {
        rows.push({
          row: [
            "",
            user.fio || "",
            user.position || "",
            user.phone_local || "",
            user.phone_city || "",
            user.phone_mobile || "",
            user.phone_home || "",
            user.email || "",
          ],
          type: employeeIndex % 2 === 0 ? "employee" : "employeeAlt",
        });
        employeeIndex++;
      });
    });

    // Пустая строка между отделами
    rows.push({ row: ["", "", "", "", "", "", "", ""], type: "empty" });
  });

  // Преобразуем в массив массивов для XLSX
  const data = rows.map((r) => r.row);
  const merges = [];

  // Формируем объединения ячеек
  rows.forEach((item, rowIndex) => {
    if (item.merge) {
      merges.push({ s: { r: rowIndex, c: 0 }, e: { r: rowIndex, c: 7 } });
    }
  });

  // Создаём рабочий лист
  const ws = XLSX.utils.aoa_to_sheet(data);

  // Применяем стили
  rows.forEach((item, rowIndex) => {
    const style = styles[item.type] || styles.empty;
    item.row.forEach((cell, colIndex) => {
      const cellRef = XLSX.utils.encode_cell({ r: rowIndex, c: colIndex });
      if (!ws[cellRef]) return;
      ws[cellRef].s = style;
    });
  });

  // Применяем объединения
  ws["!merges"] = merges;

  // Устанавливаем ширину колонок (альбомный A4)
  ws["!cols"] = [
    { wch: 2 }, // Отступ
    { wch: 30 }, // ФИО
    { wch: 25 }, // Должность
    { wch: 12 }, // Внутренний
    { wch: 15 }, // Городской
    { wch: 18 }, // Мобильный
    { wch: 18 }, // Домашний
    { wch: 30 }, // Email
  ];

  // Устанавливаем высоту строк
  ws["!rows"] = rows.map((item) => {
    if (item.type === "header") return { hpt: 25 };
    if (item.type === "columnHeaders") return { hpt: 22 };
    if (item.type === "department" || item.type === "subdepartment")
      return { hpt: 20 };
    if (item.type === "empty") return { hpt: 8 };
    return { hpt: 15 };
  });

  // Создаём книгу
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, filial.name.substring(0, 31));

  // Генерируем имя файла
  const fileName = selectedDepartmentId
    ? `${filial.name}_${departments.find((d) => d.id === selectedDepartmentId)?.name || "отдел"}.xlsx`
    : `${filial.name}.xlsx`;

  // Скачиваем файл
  XLSX.writeFile(wb, fileName);
};
