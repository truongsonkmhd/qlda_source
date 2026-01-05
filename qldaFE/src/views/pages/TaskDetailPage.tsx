import { Button } from "@/components/ui/button";
import { useNavigate, useParams } from "react-router-dom";
import { TaskDetail } from "../tasks/TaskDetail";
import { useTaskGetById } from "@/hooks/projectTask/useTaskGetByID";

export default function TaskDetailPage() {
  const navigate = useNavigate();
  const { taskId } = useParams<{ taskId?: string }>();

  // Lấy task chi tiết
  const { projectTask, isLoading, error } = useTaskGetById(taskId ?? "");

  if (isLoading) {
    return <div>Đang tải dữ liệu công việc...</div>;
  }

  if (error || !projectTask) {
    return (
      <div>
        <p>Không thể tải dữ liệu công việc hoặc công việc không tồn tại.</p>
        <Button onClick={() => navigate("/dashboard")}>
          Quay về Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <TaskDetail
        task={projectTask}
      />
    </div>
  );
}
