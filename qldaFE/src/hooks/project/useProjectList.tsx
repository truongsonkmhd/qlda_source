import { useMemo, useState } from "react";
import { toast } from "sonner";
import { saveAs } from "file-saver";
import projectService from "@/services/ProjectService";
import { useProjects } from "@/hooks/project/useProjects";
import { Project } from "@/types/project";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export function useProjectList() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [contractorTypeFilter, setContractorTypeFilter] = useState("all");

  const { projects, isLoading, refetch } = useProjects();
  const { hasPermission } = useAuth();
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    description: React.ReactNode;
    isLoading: boolean;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    isLoading: false,
    onConfirm: () => { },
  });

  const exportDashboardXlsx = async () => {
    toast.promise(
      (async () => {
        const response = await projectService.exportDashboard();
        const contentType = response.headers["content-type"];

        if (
          !contentType ||
          !contentType.includes(
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          )
        ) {
          throw new Error(
            "Dữ liệu trả về không phải file Excel hợp lệ. Content-Type: " +
            contentType
          );
        }

        const blob = new Blob([response.data], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });
        saveAs(blob, "bao_cao_thong_ke_du_an.xlsx");
      })(),
      {
        loading: "Đang xuất báo cáo...",
        success: "Xuất cáo cáo thành công!",
        error: (err) =>
          `Xuất báo cáo thất bại: ${err instanceof Error ? err.message : "Lỗi không xác định"
          }`,
      }
    );
  };

  const filteredProjects = useMemo(() => {
    const now = new Date();

    return projects.filter((project) => {
      const q = searchTerm.toLowerCase();

      const matchesSearch =
        project.name.toLowerCase().includes(q) ||
        (project.userManager?.fullName || project.manager || "").toLowerCase().includes(q) ||
        (project.location || "").toLowerCase().includes(q);

      let matchesStatus = false;

      if (statusFilter === "all") {
        matchesStatus = true;
      } else if (statusFilter === "DELAYED") {
        matchesStatus = project.endDate
          ? new Date(project.endDate) < now && project.status !== "COMPLETED"
          : false;
      } else {
        matchesStatus = project.status === statusFilter;
      }

      const matchContractorType =
        contractorTypeFilter === "all" || project.contractorType === contractorTypeFilter;

      return matchesSearch && matchesStatus && matchContractorType;
    });
  }, [projects, searchTerm, statusFilter, contractorTypeFilter]);

  const handleCreateProject = () => {
    navigate("/projects/new");
  };
  const handleViewProject = (p: Project) => {
    navigate(`/projects/${p.id}`);
  };
  const handleEditProject = (p: Project) => {
    navigate(`/projects/${p.id}/edit`);
  };
  const handleCopyProject = (p: Project) => {
    navigate(`/projects/new?copyFrom=${p.id}`);
    toast.info("Các thông tin của dự án đã được sao chép vào form tạo mới.");
  };

  const handleDeleteProject = (project: Project) => {
    const performDelete = async () => {
      setConfirmState((prev) => ({ ...prev, isLoading: true }));

      try {
        await projectService.delete(project.id, project.name);
        toast.success(`Đã xóa dự án "${project.name}" thành công.`);
        refetch();
        setConfirmState((prev) => ({
          ...prev,
          isOpen: false,
          isLoading: false,
        }));
      } catch (error) {
        toast.error(`Xóa dự án "${project.name}" thất bại.`);
        setConfirmState((prev) => ({
          ...prev,
          isLoading: false,
          isOpen: false,
        }));
      }
    };

    setConfirmState({
      isOpen: true,
      isLoading: false,
      title: "Bạn có chắc chắn không?",
      description: (
        <>
          Hành động này sẽ xóa vĩnh viễn dự án <strong>"{project.name}"</strong>
          .
          <br />
          Bạn sẽ không thể hoàn tác hành động này.
        </>
      ),
      onConfirm: performDelete,
    });
  };

  return {
    // State và hàm cho việc tìm kiếm, lọc
    searchTerm,
    setSearchTerm,
    statusFilter,
    contractorTypeFilter,
    setStatusFilter,
    setContractorTypeFilter,

    // Dữ liệu và trạng thái loading
    projects, // Trả về list gốc để tính stats
    isLoading,
    refetch,
    filteredProjects, // Trả về list đã filter để render

    // State và hàm cho việc xác nhận xóa
    confirmState,
    setConfirmState,
    handleDeleteProject,

    // Các hàm tiện ích và điều hướng
    exportDashboardXlsx,
    handleCreateProject,
    handleViewProject,
    handleEditProject,
    handleCopyProject,
  };
}
