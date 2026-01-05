import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ProjectForm } from "@/views/projects/ProjectForm";
import projectService from "@/services/ProjectService";
import { Project } from "@/types/project";
import { toLocalISOString } from "@/utils/dateUtils";
import { useEffect, useState } from "react";
import { useProjectGetById } from "@/hooks/project/useProjectGetByID";

//utils: xóa tất cả id của các object lồng nhau nhé
const stripIds = (project: Project): Partial<Project> => {
  // Tạo một bản sao sâu để không ảnh hưởng đến cache của react-query
  const newProject = JSON.parse(JSON.stringify(project));

  delete newProject.id;
  newProject.phases?.forEach((phase: any) => {
    delete phase.id;
    phase.tasks?.forEach((task: any) => {
      delete task.id;
    });
  });
  return newProject;
};

export default function ProjectCreatePage() {
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const copyFromId = searchParams.get('copyFrom');

  const [initialData, setInitialData] = useState<Partial<Project> | undefined>(undefined);

  const { project: originalProject, isLoading: isLoadingOriginal } = useProjectGetById(copyFromId);

  // Effect này sẽ chạy khi dữ liệu của dự án gốc được tải xong
  useEffect(() => {
    if (originalProject) {
      const preparedData = stripIds(originalProject);

      preparedData.name = `(Bản sao) ${preparedData.name}`;
      preparedData.status = 'PLANNING';
      preparedData.progress = 0;

      setInitialData(preparedData);
    }
  }, [originalProject]);

  const handleSaveProject = async (projectData: Project) => {
    const dataToSave = {
      ...projectData,
      createdAt: toLocalISOString(),
      updatedAt: toLocalISOString(),
    };

    const savePromise = projectService.create(dataToSave);

    toast.promise(savePromise, {
      loading: "Đang tạo dự án...",
      success: () => {
        // Sau khi thành công, chuyển hướng về trang danh sách
        navigate("/projects");
        return "Tạo dự án thành công!";
      },
      error: () => "Tạo dự án thất bại.",
    });
  };

  const handleCancel = () => {
    navigate("/projects");
  };

  if (isLoadingOriginal) {
    return <div>Đang chuẩn bị form sao chép...</div>;
  }

  if (copyFromId && !originalProject) {
    return <div>Không tìm thấy dự án gốc để sao chép.</div>
  }

  const isCopyMode = !!copyFromId;
  const pageTitle = isCopyMode ? "Sao chép Dự án" : "Tạo Dự án Mới";
  const formMode = isCopyMode ? "copy" : "create";

  return (
    <div className="space-y-4 px-3 sm:px-0">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">{pageTitle}</h2>
      </div>
      <ProjectForm
        key={initialData ? 'copy-mode' : 'create-mode'}
        project={initialData}
        mode={formMode}
        onSave={handleSaveProject}
        onCancel={handleCancel}
      />
    </div>
  );
}