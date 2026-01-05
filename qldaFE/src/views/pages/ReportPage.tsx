import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
} from "recharts";

import { Project } from "@/types/project";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useProjects } from "@/hooks/project/useProjects";
// ====================== Helper ======================
function getProjectsForYear(
  projects: ReturnType<typeof mapProjects>[number][],
  year: number
) {
  return projects
    .map((p) => {
      if (year < p.startYear || year > p.endYear) return null;

      const start = year === p.startYear ? p.startMonth : 1;
      const end = year === p.endYear ? p.endMonth : 12;

      return {
        emp: p.emp,
        project: p.project,
        start,
        dur: end - start + 1,
        status: p.status,
        startYear: p.startYear,
        endYear: p.endYear,
        endMonth: p.endMonth,
      };
    })
    .filter(Boolean);
}

// Chuyển từ Project (API) sang dữ liệu hiển thị
function mapProjects(projects: Project[]) {
  return projects.map((p) => {
    const start = new Date(p.startDate);
    const end = new Date(p.endDate);
    return {
      emp: p.userManager?.fullName || p.manager || "Chưa phân công",
      project: p.name,
      startYear: start.getFullYear(),
      startMonth: start.getMonth() + 1,
      endYear: end.getFullYear(),
      endMonth: end.getMonth() + 1,
      status: p.status,
    };
  });
}

// ====================== COMPONENT ======================
export default function ReportPage() {
  const { projects } = useProjects();
  const [currentYear, setCurrentYear] = useState<number>(
    new Date().getFullYear()
  );
  const [selectedEmps, setSelectedEmps] = useState<string[]>(["ALL"]);

  useEffect(() => {
    if (projects.length > 0) {
      const years = projects.flatMap((p) => [
        new Date(p.startDate).getFullYear(),
        new Date(p.endDate).getFullYear(),
      ]);
      setCurrentYear(Math.min(...years));
    }
  }, [projects]);
  const handleToggleEmp = (emp: string) => {
    if (emp === "ALL") {
      setSelectedEmps(["ALL"]);
    } else {
      setSelectedEmps((prev) => {
        const newSelected = prev.includes(emp)
          ? prev.filter((e) => e !== emp)
          : [...prev.filter((e) => e !== "ALL"), emp]; // bỏ "ALL" nếu chọn nhân viên riêng lẻ
        return newSelected.length === 0 ? ["ALL"] : newSelected;
      });
    }
  };

  const rawProjects = mapProjects(projects);

  const minYear = Math.min(...rawProjects.map((p) => p.startYear));
  const maxYear = Math.max(...rawProjects.map((p) => p.endYear));

  const employees = [...new Set(rawProjects.map((p) => p.emp))];

  // Lọc nhân viên
  const filteredEmployees = selectedEmps.includes("ALL")
    ? employees
    : selectedEmps;

  const chartData = filteredEmployees.map((emp) => {
    const empProjects = getProjectsForYear(
      rawProjects.filter((p) => p.emp === emp),
      currentYear
    );
    const row: Record<string, any> = { emp };
    empProjects.forEach((p, i) => {
      row[`start_${i}`] = p.start;
      row[`dur_${i}`] = p.dur;
      row[`label_${i}`] = p.project;
      row[`startYear_${i}`] = p.startYear;
      row[`endYear_${i}`] = p.endYear;
      row[`endMonth_${i}`] = p.endMonth;
    });
    return row;
  });

  const projectsNames = [...new Set(rawProjects.map((p) => p.project))];
  const projectColors: Record<string, string> = {};
  const palette = [
    "#82ca9d",
    "#8884d8",
    "#ffc658",
    "#ff7f7f",
    "#8dd1e1",
    "#a4de6c",
    "#d0ed57",
    "#6495ED",
    "#FF8C00",
    "#FFD700",
  ];
  projectsNames.forEach((prj, i) => {
    projectColors[prj] = palette[i % palette.length];
  });

  // Tính số lượng dự án tối đa trên mỗi nhân viên
  const maxProjectsPerEmp = Math.max(
    ...chartData.map(
      (row) => Object.keys(row).filter((k) => k.startsWith("dur_")).length
    ),
    0
  );

  return (
    <div style={{ padding: "20px" }}>
      <h2 className="text-2xl font-bold mb-4">Thống kê dự án </h2>

      {/* Bộ lọc nhân viên */}
      <div className="mb-4">
        <label className="mr-2 font-medium">Chọn nhân viên:</label>
        <div className="flex flex-wrap gap-4 mt-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={selectedEmps.includes("ALL")}
              onChange={() => handleToggleEmp("ALL")}
            />
            <span>Tất cả</span>
          </label>
          {employees.map((emp) => (
            <label key={emp} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selectedEmps.includes(emp)}
                onChange={() => handleToggleEmp(emp)}
              />
              <span>{emp}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Điều hướng năm */}
      <div className="flex justify-center items-center gap-4">
        <button
          onClick={() => setCurrentYear((y) => Math.max(minYear, y - 1))}
          disabled={currentYear <= minYear}
          className="flex items-center gap-1 px-3 py-1 bg-white border rounded-lg shadow-sm hover:bg-gray-100 disabled:opacity-50"
        >
          <ChevronLeft size={18} />
          <span>{currentYear - 1}</span>
        </button>

        <span className="text-lg font-semibold px-4">{currentYear}</span>

        <button
          onClick={() => setCurrentYear((y) => Math.min(maxYear, y + 1))}
          disabled={currentYear >= maxYear}
          className="flex items-center gap-1 px-3 py-1 bg-white border rounded-lg shadow-sm hover:bg-gray-100 disabled:opacity-50"
        >
          <span>{currentYear + 1}</span>
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Biểu đồ */}
      <ResponsiveContainer width="98%" height={500}>
        <BarChart
          layout="vertical"
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            type="number"
            domain={[1, 13]}
            allowDecimals={false}
            ticks={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]}
            label={{
              value: "Tháng",
              position: "insideBottomRight",
              offset: -5,
            }}
          />
          <YAxis type="category" dataKey="emp" />
          <Tooltip
            formatter={(value, key, props) => {
              if (typeof key === "string" && key.startsWith("dur_")) {
                const idx = key.split("_")[1];
                const startMonth = props.payload[`start_${idx}`];
                const startYear = props.payload[`startYear_${idx}`];
                const endYear = props.payload[`endYear_${idx}`];
                const endMonth = props.payload[`endMonth_${idx}`];
                const label = props.payload[`label_${idx}`];

                return [
                  `Từ tháng ${startMonth}/${startYear} đến tháng ${endMonth}/${endYear}`,
                  label,
                ];
              }
              return value;
            }}
          />

          {Array.from({ length: maxProjectsPerEmp }).map((_, i) => (
            <React.Fragment key={i}>
              <Bar
                dataKey={`start_${i}`}
                stackId={`p${i}`}
                fill="transparent"
              />
              <Bar dataKey={`dur_${i}`} stackId={`p${i}`} barSize={20}>
                {chartData.map((row, j) => {
                  const label = row[`label_${i}`];
                  return (
                    <Cell
                      key={`cell-${i}-${j}`}
                      fill={label ? projectColors[label] : "transparent"}
                    />
                  );
                })}
              </Bar>
            </React.Fragment>
          ))}
        </BarChart>
      </ResponsiveContainer>

      {/* 5. Chú giải */}
      <div>
        <h4 className="font-medium mb-2">Chú giải dự án</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {projectsNames.map((project) => (
            <div key={project} className="flex items-center gap-2">
              <div
                className="w-4 h-4 border border-gray-300"
                style={{ backgroundColor: projectColors[project] }}
              />
              <span>{project}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
