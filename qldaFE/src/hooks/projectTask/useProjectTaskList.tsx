import { ProjectTask } from "@/types/project";
import { useNavigate } from "react-router-dom";

export function useProjectTaskList() {
  const navigate = useNavigate();

  const handleCreateTask = () => {
    navigate("/tasks/new");
  };
  const handleViewTask = (p: ProjectTask) => {
    navigate(`/tasks/${p.id}`);
  };
  const handleEditTask = (p: ProjectTask) => {
    navigate(`/tasks/${p.id}/edit`);
  };
  return {
    handleCreateTask,
    handleViewTask,
    handleEditTask,
  };
}
