import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ProjectForm } from "@/views/projects/ProjectForm";
import projectService from "@/services/ProjectService";
import { Project } from "@/types/project";
import { toLocalISOString } from "@/utils/dateUtils";
import { useProjectGetById } from "@/hooks/project/useProjectGetByID";
import PageLoader from "./PageLoader";

export default function ProjectEditPage() {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();
  
  // Dùng hook để fetch dữ liệu dự án cần sửa
  const { project, isLoading, refetch } = useProjectGetById(projectId);

  const handleSaveProject = async (projectData: Project) => {
    if (!projectId) return;

    const dataToSave = {
      ...projectData,
      updatedAt: toLocalISOString(),
    };

    const savePromise = projectService.update(projectId, dataToSave);

    toast.promise(savePromise, {
      loading: "Đang cập nhật dự án...",
      success: () => {
        navigate(`/projects/${projectId}`); // Quay về trang chi tiết sau khi sửa
        return "Cập nhật dự án thành công!";
      },
      error: () => "Cập nhật dự án thất bại.",
    });
  };

  const handleCancel = () => {
    navigate(`/projects/${projectId}`); // Quay về trang chi tiết nếu hủy
  };

  if (isLoading) {
    return <PageLoader />;
  }

  if (!project) {
    return <div>Không tìm thấy dự án.</div>;
  }

  return (
    <div className="space-y-4 px-3 sm:px-0">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Chỉnh Sửa Dự Án</h2>
      </div>
      <ProjectForm
        project={project} // Truyền dữ liệu cũ vào form
        mode="edit"
        onSave={handleSaveProject}
        onCancel={handleCancel}
      />
    </div>
  );
}