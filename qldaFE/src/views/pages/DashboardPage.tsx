import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatActivityTime } from "@/helpers/timeFormatter";
import { useProjectList } from "@/hooks/project/useProjectList";
import { useUserActivities } from "@/hooks/useUserActivities";
import { DashboardStats1 } from "@/views/dashboard/DashboardStats1";
import {
  FileDown,
  Plus,
  User,
  Calendar,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import { ActivityDialog } from "../dashboard/ActivityDialog";
import Can from "@/components/auth/Can";
import { PERMISSIONS } from "@/config/permissions";
import { Project } from "@/types/project";
import { ProjectTask } from "@/types/project";
import projectTaskService, {
  TaskCountDTO,
} from "@/services/projectTaskService";

// Component: Biểu đồ tròn trạng thái công việc
const TaskStatusChartCard = ({ data }: { data: any[] }) => {
  const COLORS = {
    "Chưa bắt đầu": "#9ca3af",
    "Đang thực hiện": "#3b82f6",
    "Hoàn thành": "#22c55e",
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Phân Bổ Trạng Thái Công Việc</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
                label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[entry.name as keyof typeof COLORS]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [`${value} công việc`, name]}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[250px] flex items-center justify-center text-muted-foreground">
            Chưa có dữ liệu công việc.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Component: Danh sách công việc cần hành động (quá hạn)
const ActionableTasksCard = ({ tasks }: { tasks: ProjectTask[] }) => {
  const navigate = useNavigate();
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-destructive" />
          <CardTitle className="text-lg">Công Việc Cần Chú Ý</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 max-h-[250px] overflow-y-auto">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <div
              key={task.id}
              className="text-sm p-2 rounded-md border border-destructive/20 bg-destructive/5 cursor-pointer hover:bg-destructive/10"
              onClick={() => navigate(`/tasks/${task.id}`)}
            >
              <p className="font-semibold">{task.name}</p>
              <p className="text-xs text-muted-foreground">
                Dự án: {task.projectDTO?.name || "N/A"} - Hạn chót:{" "}
                {new Date(task.endDate!).toLocaleDateString("vi-VN")}
              </p>
            </div>
          ))
        ) : (
          <div className="h-[100px] flex items-center justify-center text-sm text-muted-foreground">
            Không có công việc nào quá hạn.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Component: Thẻ hiển thị từng dự án (từ code gốc của bạn)
const PROGRESS_COLORS = {
  ON_TRACK: "#3b82f6",
  DELAYED: "#ef4444",
};

const ProjectChartCard = ({
  project,
  onClick,
}: {
  project: Project;
  onClick: (p: Project) => void;
}) => {
  const progress = Number(project.progress) || 0;
  const now = new Date();
  const isDelayed = project.endDate
    ? new Date(project.endDate) < now && project.status !== "COMPLETED"
    : false;
  const chartData = [{ name: "progress", value: progress }];
  const color = isDelayed ? PROGRESS_COLORS.DELAYED : PROGRESS_COLORS.ON_TRACK;

  return (
    <Card
      onClick={() => onClick(project)}
      className="cursor-pointer hover:border-primary transition-all group h-full"
    >
      <CardContent className="p-4 flex flex-col justify-between h-full">
        <div>
          <div className="flex justify-between items-start">
            <h3 className="font-bold text-base mb-1 group-hover:text-primary">
              {project.name}
            </h3>
            {isDelayed && (
              <AlertTriangle className="w-4 h-4 text-destructive" />
            )}
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            Quản lý: {project.userManager?.fullName || "N/A"}
          </p>
        </div>
        <div className="flex items-center justify-between mt-auto">
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span>
                {project.endDate
                  ? new Date(project.endDate).toLocaleDateString("vi-VN")
                  : "N/A"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-muted-foreground" />
              <span>{project.teamSize} thành viên</span>
            </div>
          </div>
          <div className="w-20 h-20">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                innerRadius="70%"
                outerRadius="100%"
                data={chartData}
                startAngle={90}
                endAngle={-270}
              >
                <PolarAngleAxis
                  type="number"
                  domain={[0, 100]}
                  angleAxisId={0}
                  tick={false}
                />
                <RadialBar
                  background
                  dataKey="value"
                  cornerRadius={10}
                  angleAxisId={0}
                >
                  <Cell fill={color} />
                </RadialBar>
                <text
                  x="50%"
                  y="50%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-lg font-bold fill-foreground"
                >
                  {`${progress}%`}
                </text>
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// --- COMPONENT CHÍNH CỦA DASHBOARD ---
export default function DashboardPage() {
  const navigate = useNavigate();
  const { projects, isLoading, exportDashboardXlsx } = useProjectList();
  const [openDialog, setOpenDialog] = useState(false);
  const { activities, isLoading: loadingActivities } = useUserActivities(5000);
  const [currentPage, setCurrentPage] = useState(1);
  const PROJECTS_PER_PAGE = 7;

  // State mới để lưu dữ liệu thống kê công việc
  const [taskCounts, setTaskCounts] = useState<TaskCountDTO[]>([]);
  const [overdueTasks, setOverdueTasks] = useState<ProjectTask[]>([]);

  // Lấy dữ liệu công việc khi component được mount
  useEffect(() => {
    const fetchTaskData = async () => {
      try {
        const counts = await projectTaskService.countTask();
        setTaskCounts(counts || []);

        const overdueResult = await projectTaskService.searchNormal(
          "",
          0,
          5,
          "overdue"
        );
        setOverdueTasks(overdueResult.content || []);
      } catch (err) {
        console.error("Lỗi lấy dữ liệu công việc:", err);
      }
    };
    fetchTaskData();
  }, []);

  const {
    stats,
    progressChartData,
    totalPages,
    paginatedProjects,
    taskStatusChartData,
  } = useMemo(() => {
    const totalProjects = projects.length;
    const now = new Date();
    // 1. Dữ liệu thống kê dự án (giữ nguyên từ code của bạn)
    const statsData = {
      totalProjects,
      planningProjects: projects.filter((p) => p.status === "PLANNING").length,
      activeProjects: projects.filter((p) => p.status === "ACTIVE").length,
      inProgressProjects: projects.filter((p) => p.status === "IN_PROGRESS")
        .length,
      completedProjects: projects.filter((p) => p.status === "COMPLETED")
        .length,
      onHoldProjects: projects.filter((p) => p.status === "ON_HOLD").length,
      delayedProjects: projects.filter((p) =>
        p.endDate
          ? new Date(p.endDate) < now && p.status !== "COMPLETED"
          : false
      ).length,
      teamMembers: projects.reduce(
        (sum, p) => sum + (Number(p.teamSize) || 0),
        0
      ),
      avgProgress:
        totalProjects === 0
          ? 0
          : Math.round(
            projects.reduce((s, p) => s + (Number(p.progress) || 0), 0) /
            totalProjects
          ),
    };

    // 2. Dữ liệu cho biểu đồ cột tiến độ dự án (giữ nguyên)
    const runningProjects = projects
      .filter((p) => p.status !== "COMPLETED" && p.status !== "ON_HOLD")
      .sort((a, b) => (Number(a.progress) || 0) - (Number(b.progress) || 0));

    const totalPages = Math.ceil(runningProjects.length / PROJECTS_PER_PAGE);
    const startIndex = (currentPage - 1) * PROJECTS_PER_PAGE;
    const endIndex = startIndex + PROJECTS_PER_PAGE;
    const paginatedData = runningProjects.slice(startIndex, endIndex);

    const progressData = paginatedData.map((p) => ({
      id: p.id,
      name: p.name,
      progress: Number(p.progress) || 0,
      isDelayed: p.endDate
        ? new Date(p.endDate) < now && p.status !== "COMPLETED"
        : false,
    }));

    // 3. Dữ liệu mới cho biểu đồ tròn trạng thái công việc
    const getCount = (id: string) =>
      taskCounts.find((c) => c.id === id)?.count || 0;
    const taskStatusChartData = [
      { name: "Chưa bắt đầu", value: getCount("NOT_STARTED") },
      { name: "Đang thực hiện", value: getCount("IN_PROGRESS") },
      { name: "Hoàn thành", value: getCount("COMPLETED") },
    ].filter((item) => item.value > 0); // Chỉ hiển thị các trạng thái có công việc

    return {
      stats: statsData,
      progressChartData: progressData,
      totalPages,
      paginatedProjects: runningProjects,
      taskStatusChartData,
    };
  }, [projects, currentPage, taskCounts]);

  const handleCreateProject = () => navigate(`/projects/new`);
  const handleViewProject = (project: Project) =>
    navigate(`/projects/${project.id}`);
  const handleBarClick = (data: any) => {
    if (data && data.activePayload && data.activePayload[0]) {
      const projectId = data.activePayload[0].payload.id;
      navigate(`/projects/${projectId}`);
    }
  };

  return (
    <div className="space-y-6 px-1 sm:px-0">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Bảng Điều Khiển
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Tổng quan tình hình các dự án và công việc của bạn.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Can requiredPermission={PERMISSIONS.DASHBOARD_VIEW}>
            <Button
              variant="outline"
              size="lg"
              onClick={() => exportDashboardXlsx()}
            >
              <FileDown className="w-4 h-4 mr-2" />
              Xuất Báo Cáo
            </Button>
          </Can>
          <Can requiredPermission={PERMISSIONS.PROJECT_CREATE}>
            <Button
              variant="construction"
              className="sm:px-4"
              onClick={handleCreateProject}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline ml-2">Dự Án Mới</span>
            </Button>
          </Can>
        </div>
      </div>

      {/* HÀNG 1: Thống kê trạng thái dự án (giữ nguyên) */}
      <DashboardStats1 stats={stats} />

      {/* HÀNG 2: Thống kê trực quan về công việc (phần mới) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          <TaskStatusChartCard data={taskStatusChartData} />
        </div>
        <div className="lg:col-span-2">
          <ActionableTasksCard tasks={overdueTasks} />
        </div>
      </div>

      {/* HÀNG 3: Biểu đồ tiến độ các dự án đang chạy (giữ nguyên) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Tiến Độ Các Dự Án Đang Chạy</CardTitle>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium text-muted-foreground">
                Trang {currentPage} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart
              layout="vertical"
              data={progressChartData}
              margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              onClick={handleBarClick}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} unit="%" fontSize={12} />
              <YAxis
                dataKey="name"
                type="category"
                width={180}
                fontSize={12}
                interval={0}
                tickFormatter={(value) =>
                  value.length > 25 ? `${value.substring(0, 22)}...` : value
                }
              />
              <Tooltip
                cursor={{ fill: "rgba(240, 240, 240, 0.5)" }}
                formatter={(value: number, name, props) => [
                  `${props.payload.progress}%`,
                  props.payload.name,
                ]}
              />
              <Bar dataKey="progress" barSize={20}>
                {progressChartData.map((entry, index) => (
                  <Cell
                    cursor="pointer"
                    fill={
                      entry.isDelayed
                        ? PROGRESS_COLORS.DELAYED
                        : PROGRESS_COLORS.ON_TRACK
                    }
                    key={`cell-${index}`}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* HÀNG 4: Danh sách dự án và Hoạt động gần đây (giữ nguyên) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                Danh Sách Dự Án Đang Hoạt Động
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  ...Skeleton...
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {projects
                    .filter(
                      (p) => p.status !== "COMPLETED" && p.status !== "ON_HOLD"
                    )
                    .sort(
                      (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                    )
                    .map((project) => (
                      <ProjectChartCard
                        key={project.id}
                        project={project}
                        onClick={handleViewProject}
                      />
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Hoạt Động Gần Đây</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm max-h-[700px] overflow-y-auto">
              {loadingActivities ? (
                <div>...Loading...</div>
              ) : activities.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Chưa có hoạt động nào
                </p>
              ) : (
                <>
                  {[...activities].slice(0, 10).map((act) => (
                    <div key={act.id}>
                      <span className="font-medium">{act.fullName}</span>{" "}
                      {act.action}
                      <div className="text-muted-foreground text-xs">
                        {formatActivityTime(
                          new Date(parseInt(act.id.substring(0, 8), 16) * 1000)
                        )}
                      </div>
                    </div>
                  ))}
                  {activities.length > 9 && (
                    <div className="pt-2 text-right">
                      <button
                        onClick={() => setOpenDialog(true)}
                        className="text-primary text-sm font-medium hover:underline"
                      >
                        Xem tất cả →
                      </button>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <ActivityDialog open={openDialog} onClose={() => setOpenDialog(false)} />
    </div>
  );
}
