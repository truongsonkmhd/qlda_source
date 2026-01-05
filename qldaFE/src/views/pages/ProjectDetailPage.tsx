import { Button } from "@/components/ui/button";
import { useProjectGetById } from "@/hooks/project/useProjectGetByID";
import { useNavigate, useParams } from "react-router-dom";
import { ProjectDetail } from "../projects/ProjectDetail";
import { PERMISSIONS } from "@/config/permissions";
import { useAuth } from "@/context/AuthContext";
import PageLoader from "./PageLoader";

export default function ProjectDetailPage() {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId?: string }>();
  const { project, isLoading, error } = useProjectGetById(projectId ?? "");
  const { hasPermission } = useAuth();

  if (isLoading) {
    return <PageLoader />;
  }

  if (error || !project) {
    return (
      <div>
        <p>Không thể tải dữ liệu dự án hoặc dự án không tồn tại.</p>
        <Button onClick={() => navigate("/dashboard")}>Quay về Dashboard</Button>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <ProjectDetail
        project={project}
        onEdit={hasPermission(PERMISSIONS.PROJECT_EDIT)
          ? () => navigate(`/projects/${project.id}/edit`)
          : undefined}
        onCopy={hasPermission(PERMISSIONS.PROJECT_CREATE)
          ? () => navigate(`/projects/new?copyFrom=${project.id}`)
          : undefined}
      />
    </div>
  );
}
