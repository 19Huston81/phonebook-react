import { useState, useRef, useEffect } from "react";
import {
  ChevronDown,
  ChevronRight,
  Building,
  Users,
  Navigation,
  X,
} from "lucide-react";
import { useData } from "../context/DataProvider";
import { EmployeeCard } from "./EmployeeCard";
import { EmployeeTableRow } from "./EmployeeTableRow";
import { EmployeeCompactRow } from "./EmployeeCompactRow";

export const FilialAccordion = ({
  viewMode = "cards",
  isFavorite,
  onToggleFavorite,
}) => {
  const { filials, departments, users } = useData();

  const [openFilialId, setOpenFilialId] = useState(null);
  const [openDeptId, setOpenDeptId] = useState(null);
  const [showStickyHeader, setShowStickyHeader] = useState(false);

  const filialRefs = useRef({});
  const deptRefs = useRef({});

  const toggleFilial = (filialId) => {
    setOpenFilialId((prevId) => (prevId === filialId ? null : filialId));
    setOpenDeptId(null);
  };

  const toggleDepartment = (deptId) => {
    setOpenDeptId((prevId) => (prevId === deptId ? null : deptId));
  };

  useEffect(() => {
    if (openFilialId && filialRefs.current[openFilialId]) {
      filialRefs.current[openFilialId].scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [openFilialId]);

  useEffect(() => {
    if (openDeptId && deptRefs.current[openDeptId]) {
      deptRefs.current[openDeptId].scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [openDeptId]);

  // Автоматическое отображение/скрытие липкого заголовка с гистерезисом
  useEffect(() => {
    if (!openDeptId) {
      setShowStickyHeader(false);
      return;
    }

    const STICKY_HEIGHT = 60;
    const SHOW_OFFSET = 10;
    const HIDE_OFFSET = 30;

    const handleScroll = () => {
      const deptElement = deptRefs.current[openDeptId];
      if (!deptElement) {
        setShowStickyHeader(false);
        return;
      }

      const rect = deptElement.getBoundingClientRect();

      setShowStickyHeader((prev) => {
        if (prev) {
          const shouldHide =
            rect.top > STICKY_HEIGHT + HIDE_OFFSET ||
            rect.bottom < STICKY_HEIGHT;
          return !shouldHide;
        } else {
          const shouldShow =
            rect.top < STICKY_HEIGHT - SHOW_OFFSET &&
            rect.bottom > STICKY_HEIGHT + SHOW_OFFSET;
          return shouldShow;
        }
      });
    };

    const timer = setTimeout(() => {
      window.addEventListener("scroll", handleScroll, { passive: true });
      handleScroll();
    }, 500);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [openDeptId]);

  const activeFilial = filials.find((f) => f.id === openFilialId);
  const activeDept = openDeptId
    ? departments.find((d) => d.id === openDeptId)
    : null;

  const stickyLabel =
    activeFilial && activeDept
      ? `${activeFilial.name} → ${activeDept.name}`
      : activeFilial?.name || "";

  const sortedFilials = [...filials].sort((a, b) => a.sort - b.sort);

  return (
    <div className="space-y-3">
      {/* 📌 ЛИПКИЙ ЗАГОЛОВОК КОНТЕКСТА (хлебные крошки) */}
      {stickyLabel && (
        <div
          className={`sticky top-0 z-30 bg-blue-600 text-white px-4 py-3 shadow-lg rounded-b-lg mb-3 border-t border-blue-500 transition-all duration-300 ${
            showStickyHeader
              ? "opacity-100 translate-y-0"
              : "opacity-0 -translate-y-full pointer-events-none"
          }`}
        >
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 flex-shrink-0 animate-pulse" />

            <div className="flex items-center gap-2 flex-1 min-w-0 text-sm">
              {activeFilial && (
                <>
                  <button
                    onClick={() => {
                      setOpenDeptId(null);
                    }}
                    className="flex items-center gap-1.5 hover:bg-blue-700 px-2 py-1 rounded transition-colors font-medium truncate max-w-[200px]"
                    title="Перейти к филиалу"
                  >
                    <Building className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{activeFilial.name}</span>
                  </button>

                  {activeDept && (
                    <ChevronRight className="w-4 h-4 flex-shrink-0 opacity-60" />
                  )}
                </>
              )}

              {activeDept && (
                <div className="flex items-center gap-1.5 px-2 py-1 font-semibold truncate">
                  <Users className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{activeDept.name}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                if (openDeptId) {
                  setOpenDeptId(null);
                } else {
                  setOpenFilialId(null);
                }
                setShowStickyHeader(false);
              }}
              className="ml-2 p-1 hover:bg-blue-700 rounded transition-colors flex-shrink-0"
              title={openDeptId ? "Свернуть отдел" : "Свернуть филиал"}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Основной список филиалов */}
      {sortedFilials.map((filial) => {
        const isFilialOpen = openFilialId === filial.id;
        const filialDepartments = departments.filter(
          (d) => d.filial_id === filial.id,
        );
        const parentDepartments = filialDepartments
          .filter((d) => d.parent_id === 0)
          .sort((a, b) => a.sort - b.sort);

        return (
          <div
            key={filial.id}
            ref={(el) => (filialRefs.current[filial.id] = el)}
            className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-800 transition-colors duration-200"
          >
            <button
              onClick={() => toggleFilial(filial.id)}
              className={`w-full flex items-center gap-3 p-3 transition-colors text-left ${
                isFilialOpen
                  ? "bg-blue-600 text-white"
                  : "bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100"
              }`}
            >
              {isFilialOpen ? (
                <ChevronDown className="w-5 h-5 flex-shrink-0" />
              ) : (
                <ChevronRight className="w-5 h-5 flex-shrink-0" />
              )}
              <Building className="w-5 h-5 flex-shrink-0" />
              <span className="font-semibold text-sm flex-1">
                {filial.name}
              </span>
            </button>

            {isFilialOpen && (
              <div className="p-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700 transition-colors duration-200">
                {filial.intro && (
                  <div
                    className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 text-sm text-gray-700 dark:text-gray-200 rounded"
                    dangerouslySetInnerHTML={{ __html: filial.intro }}
                  />
                )}

                <div className="space-y-2">
                  {parentDepartments.map((parentDept) => {
                    const isDeptOpen = openDeptId === parentDept.id;
                    const childDepartments = filialDepartments
                      .filter((d) => d.parent_id === parentDept.id)
                      .sort((a, b) => a.sort - b.sort);

                    const allDepartmentsInGroup = [
                      parentDept,
                      ...childDepartments,
                    ];
                    const hasUsers = allDepartmentsInGroup.some((dept) =>
                      users.some(
                        (u) => u.department_id === dept.id && u.active,
                      ),
                    );

                    if (!hasUsers) return null;

                    return (
                      <div
                        key={parentDept.id}
                        ref={(el) => (deptRefs.current[parentDept.id] = el)}
                        className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-800 transition-colors duration-200"
                      >
                        <button
                          onClick={() => toggleDepartment(parentDept.id)}
                          className={`w-full flex items-center gap-2 px-4 py-3 transition-colors text-left ${
                            isDeptOpen
                              ? "bg-blue-50 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100"
                              : "bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100"
                          }`}
                        >
                          {isDeptOpen ? (
                            <ChevronDown className="w-4 h-4 flex-shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 flex-shrink-0" />
                          )}
                          <Users className="w-4 h-4 flex-shrink-0 text-blue-600 dark:text-blue-400" />
                          <span className="font-semibold text-sm flex-1">
                            {parentDept.name}
                          </span>
                        </button>

                        {isDeptOpen && (
                          <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 transition-colors duration-200">
                            {parentDept.intro && (
                              <div
                                className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 text-sm text-gray-700 dark:text-gray-200 rounded"
                                dangerouslySetInnerHTML={{
                                  __html: parentDept.intro,
                                }}
                              />
                            )}

                            {(() => {
                              const directUsers = users.filter(
                                (u) =>
                                  u.department_id === parentDept.id && u.active,
                              );

                              const usersFromNamelessChildren = childDepartments
                                .filter((childDept) => !childDept.name)
                                .flatMap((childDept) =>
                                  users.filter(
                                    (u) =>
                                      u.department_id === childDept.id &&
                                      u.active,
                                  ),
                                );

                              const mergedUsers = [
                                ...directUsers,
                                ...usersFromNamelessChildren,
                              ].sort((a, b) => a.sort - b.sort);

                              if (viewMode === "table") {
                                return (
                                  <div className="overflow-x-auto mb-3">
                                    <table className="w-full">
                                      <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                                        <tr>
                                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                            ФИО
                                          </th>
                                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                            Должность
                                          </th>
                                          <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-20">
                                            Внутренний
                                          </th>
                                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                            Мобильный
                                          </th>
                                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                            Email
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {mergedUsers.map((user) => (
                                          <EmployeeTableRow
                                            key={user.id}
                                            user={user}
                                            isFavorite={
                                              isFavorite
                                                ? isFavorite(user.id)
                                                : false
                                            }
                                            onToggleFavorite={onToggleFavorite}
                                          />
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                );
                              }

                              if (viewMode === "compact") {
                                return (
                                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden mb-3">
                                    {mergedUsers.map((user) => (
                                      <EmployeeCompactRow
                                        key={user.id}
                                        user={user}
                                        isFavorite={
                                          isFavorite
                                            ? isFavorite(user.id)
                                            : false
                                        }
                                        onToggleFavorite={onToggleFavorite}
                                      />
                                    ))}
                                  </div>
                                );
                              }

                              return mergedUsers.map((user) => (
                                <div key={user.id} className="mb-2">
                                  <EmployeeCard
                                    user={user}
                                    isFavorite={
                                      isFavorite ? isFavorite(user.id) : false
                                    }
                                    onToggleFavorite={onToggleFavorite}
                                  />
                                </div>
                              ));
                            })()}

                            {childDepartments.map((childDept) => {
                              if (!childDept.name) return null;

                              const childUsers = users
                                .filter(
                                  (u) =>
                                    u.department_id === childDept.id &&
                                    u.active,
                                )
                                .sort((a, b) => a.sort - b.sort);

                              if (childUsers.length === 0) return null;

                              return (
                                <div
                                  key={childDept.id}
                                  className="mt-4 border-l-2 border-blue-300 dark:border-blue-700 pl-3"
                                >
                                  <h4 className="font-bold text-blue-600 dark:text-blue-400 mb-1.5 text-sm">
                                    {childDept.name}
                                  </h4>
                                  {childDept.intro && (
                                    <div
                                      className="text-xs text-gray-600 dark:text-gray-400 mb-2 leading-snug"
                                      dangerouslySetInnerHTML={{
                                        __html: childDept.intro,
                                      }}
                                    />
                                  )}
                                  {viewMode === "table" ? (
                                    <div className="overflow-x-auto">
                                      <table className="w-full">
                                        <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                                          <tr>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                              ФИО
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                              Должность
                                            </th>
                                            <th className="px-3 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-20">
                                              Внутренний
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                              Мобильный
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                              Email
                                            </th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {childUsers.map((user) => (
                                            <EmployeeTableRow
                                              key={user.id}
                                              user={user}
                                              isFavorite={
                                                isFavorite
                                                  ? isFavorite(user.id)
                                                  : false
                                              }
                                              onToggleFavorite={
                                                onToggleFavorite
                                              }
                                            />
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  ) : viewMode === "compact" ? (
                                    <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                                      {childUsers.map((user) => (
                                        <EmployeeCompactRow
                                          key={user.id}
                                          user={user}
                                          isFavorite={
                                            isFavorite
                                              ? isFavorite(user.id)
                                              : false
                                          }
                                          onToggleFavorite={onToggleFavorite}
                                        />
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="space-y-2">
                                      {childUsers.map((user) => (
                                        <EmployeeCard
                                          key={user.id}
                                          user={user}
                                          isFavorite={
                                            isFavorite
                                              ? isFavorite(user.id)
                                              : false
                                          }
                                          onToggleFavorite={onToggleFavorite}
                                        />
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
